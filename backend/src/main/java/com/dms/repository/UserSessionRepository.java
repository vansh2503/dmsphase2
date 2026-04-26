package com.dms.repository;

import com.dms.entity.UserSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Repository for UserSession entity
 * Manages user sessions for authentication and security
 */
@Repository
public interface UserSessionRepository extends JpaRepository<UserSession, Long> {

    // Find by session token
    Optional<UserSession> findBySessionToken(String sessionToken);

    // Find active session by token
    @Query("SELECT s FROM UserSession s WHERE s.sessionToken = :token AND s.isActive = true AND s.expiresAt > :now")
    Optional<UserSession> findActiveSessionByToken(@Param("token") String token, @Param("now") LocalDateTime now);

    // Find all sessions for a user
    List<UserSession> findByUserIdOrderByLoginTimeDesc(Long userId);

    // Find active sessions for a user
    @Query("SELECT s FROM UserSession s WHERE s.user.id = :userId AND s.isActive = true AND s.expiresAt > :now ORDER BY s.loginTime DESC")
    List<UserSession> findActiveSessionsByUserId(@Param("userId") Long userId, @Param("now") LocalDateTime now);

    // Count active sessions for a user
    @Query("SELECT COUNT(s) FROM UserSession s WHERE s.user.id = :userId AND s.isActive = true AND s.expiresAt > :now")
    Long countActiveSessionsByUserId(@Param("userId") Long userId, @Param("now") LocalDateTime now);

    // Invalidate all sessions for a user (logout from all devices)
    @Modifying
    @Query("UPDATE UserSession s SET s.isActive = false, s.logoutTime = :logoutTime WHERE s.user.id = :userId AND s.isActive = true")
    int invalidateAllUserSessions(@Param("userId") Long userId, @Param("logoutTime") LocalDateTime logoutTime);

    // Invalidate specific session
    @Modifying
    @Query("UPDATE UserSession s SET s.isActive = false, s.logoutTime = :logoutTime WHERE s.sessionToken = :token")
    int invalidateSession(@Param("token") String token, @Param("logoutTime") LocalDateTime logoutTime);

    // Clean up expired sessions
    @Modifying
    @Query("UPDATE UserSession s SET s.isActive = false WHERE s.expiresAt < :now AND s.isActive = true")
    int deactivateExpiredSessions(@Param("now") LocalDateTime now);

    // Delete old sessions (cleanup)
    @Modifying
    @Query("DELETE FROM UserSession s WHERE s.expiresAt < :cutoffDate")
    int deleteOldSessions(@Param("cutoffDate") LocalDateTime cutoffDate);

    // Find sessions by IP address
    List<UserSession> findByIpAddressOrderByLoginTimeDesc(String ipAddress);

    // Find recent logins
    @Query("SELECT s FROM UserSession s WHERE s.loginTime >= :since ORDER BY s.loginTime DESC")
    List<UserSession> findRecentLogins(@Param("since") LocalDateTime since);

    // Statistics
    @Query("SELECT COUNT(s) FROM UserSession s WHERE s.isActive = true AND s.expiresAt > :now")
    Long countActiveSessions(@Param("now") LocalDateTime now);

    @Query("SELECT COUNT(DISTINCT s.user.id) FROM UserSession s WHERE s.isActive = true AND s.expiresAt > :now")
    Long countActiveUsers(@Param("now") LocalDateTime now);
}
