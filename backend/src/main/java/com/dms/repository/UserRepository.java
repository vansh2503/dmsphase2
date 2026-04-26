package com.dms.repository;

import com.dms.entity.User;
import com.dms.entity.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * User Repository - Data access for User entity
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * Find user by email (for login)
     */
    Optional<User> findByEmail(String email);

    /**
     * Find user by UUID
     */
    Optional<User> findByUuid(String uuid);

    /**
     * Check if email exists
     */
    boolean existsByEmail(String email);

    /**
     * Find active users by role
     */
    @Query("SELECT u FROM User u WHERE u.role = :role AND u.isActive = true AND u.isDeleted = false")
    List<User> findActiveUsersByRole(@Param("role") Role role);

    /**
     * Find all active users (not deleted)
     */
    @Query("SELECT u FROM User u WHERE u.isDeleted = false")
    List<User> findAllActive();

    /**
     * Find user by email and active status
     */
    @Query("SELECT u FROM User u WHERE u.email = :email AND u.isActive = true AND u.isDeleted = false")
    Optional<User> findByEmailAndActive(@Param("email") String email);

    /**
     * Find locked accounts where lock period has expired
     * Used by scheduled unlock job
     */
    @Query("SELECT u FROM User u WHERE u.accountLocked = true AND u.lockedUntil < :now")
    List<User> findByAccountLockedTrueAndLockedUntilBefore(@Param("now") java.time.LocalDateTime now);

    /**
     * Count currently locked accounts
     */
    @Query("SELECT COUNT(u) FROM User u WHERE u.accountLocked = true")
    long countByAccountLockedTrue();

    /**
     * Count accounts with expired lock period
     */
    @Query("SELECT COUNT(u) FROM User u WHERE u.accountLocked = true AND u.lockedUntil < :now")
    long countByAccountLockedTrueAndLockedUntilBefore(@Param("now") java.time.LocalDateTime now);
}
