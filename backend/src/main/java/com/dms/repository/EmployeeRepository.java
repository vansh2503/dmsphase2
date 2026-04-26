package com.dms.repository;

import com.dms.entity.Employee;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Employee Repository - Data access for Employee entity
 * Multi-tenant: All queries filter by dealer_id
 */
@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    /**
     * Find employee by user ID
     */
    Optional<Employee> findByUserId(Long userId);

    /**
     * Find all employees by dealer (multi-tenant)
     */
    @Query("SELECT e FROM Employee e WHERE e.dealer.id = :dealerId AND e.isDeleted = false")
    List<Employee> findByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Find all employees by dealer with pagination
     */
    @Query("SELECT e FROM Employee e WHERE e.dealer.id = :dealerId AND e.isDeleted = false")
    Page<Employee> findByDealerId(@Param("dealerId") Long dealerId, Pageable pageable);

    /**
     * Find employee by employee code and dealer
     */
    @Query("SELECT e FROM Employee e WHERE e.employeeCode = :code AND e.dealer.id = :dealerId AND e.isDeleted = false")
    Optional<Employee> findByEmployeeCodeAndDealerId(@Param("code") String code, @Param("dealerId") Long dealerId);

    /**
     * Check if employee code exists for dealer
     */
    @Query("SELECT COUNT(e) > 0 FROM Employee e WHERE e.employeeCode = :code AND e.dealer.id = :dealerId")
    boolean existsByEmployeeCodeAndDealerId(@Param("code") String code, @Param("dealerId") Long dealerId);

    /**
     * Find active employees by dealer
     */
    @Query("SELECT e FROM Employee e WHERE e.dealer.id = :dealerId AND e.isActive = true AND e.isDeleted = false")
    List<Employee> findActiveByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Search employees by name within dealer
     */
    @Query("SELECT e FROM Employee e WHERE e.dealer.id = :dealerId AND " +
           "(LOWER(e.firstName) LIKE LOWER(CONCAT('%', :name, '%')) OR " +
           "LOWER(e.lastName) LIKE LOWER(CONCAT('%', :name, '%'))) AND e.isDeleted = false")
    List<Employee> searchByNameAndDealerId(@Param("name") String name, @Param("dealerId") Long dealerId);

    /**
     * Count employees by dealer
     */
    @Query("SELECT COUNT(e) FROM Employee e WHERE e.dealer.id = :dealerId AND e.isDeleted = false")
    long countByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Search employees natively with pagination
     */
    @Query("SELECT e FROM Employee e WHERE (:dealerId IS NULL OR e.dealer.id = :dealerId) AND e.isDeleted = false AND " +
           "(:active IS NULL OR e.isActive = :active) AND " +
           "(:search IS NULL OR LOWER(e.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(e.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(e.user.email) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(e.phone) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(e.designation) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Employee> searchEmployeesPaginated(
            @Param("dealerId") Long dealerId,
            @Param("active") Boolean active,
            @Param("search") String search,
            Pageable pageable
    );
    
    /**
     * Advanced search employees (ADMIN)
     * Required: name, dealerId
     * Optional: email
     * Uses case-insensitive partial matching on firstName and lastName
     */
    @Query("SELECT e FROM Employee e WHERE e.dealer.id = :dealerId AND e.isDeleted = false AND " +
           "(LOWER(CONCAT(e.firstName, ' ', e.lastName)) LIKE LOWER(CONCAT('%', :name, '%')) OR " +
           "LOWER(e.firstName) LIKE LOWER(CONCAT('%', :name, '%')) OR " +
           "LOWER(e.lastName) LIKE LOWER(CONCAT('%', :name, '%'))) AND " +
           "(:email IS NULL OR :email = '' OR LOWER(e.user.email) LIKE LOWER(CONCAT('%', :email, '%')))")
    List<Employee> advancedSearch(
            @Param("name") String name,
            @Param("dealerId") Long dealerId,
            @Param("email") String email
    );
}
