package com.dms.repository;

import com.dms.entity.Customer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Customer Repository - Data access for Customer entity
 * Multi-tenant: All queries filter by dealer_id
 */
@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    /**
     * Find all customers by dealer (multi-tenant)
     */
    @Query("SELECT c FROM Customer c WHERE (:dealerId IS NULL OR c.dealer.id = :dealerId) AND c.isDeleted = false")
    List<Customer> findByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Find all customers by dealer with pagination
     */
    @Query("SELECT c FROM Customer c WHERE (:dealerId IS NULL OR c.dealer.id = :dealerId) AND c.isDeleted = false")
    Page<Customer> findByDealerId(@Param("dealerId") Long dealerId, Pageable pageable);

    /**
     * Find customer by customer code and dealer
     */
    @Query("SELECT c FROM Customer c WHERE c.customerCode = :code AND (:dealerId IS NULL OR c.dealer.id = :dealerId) AND c.isDeleted = false")
    Optional<Customer> findByCustomerCodeAndDealerId(@Param("code") String code, @Param("dealerId") Long dealerId);

    /**
     * Find customers by employee (assigned customers)
     */
    @Query("SELECT c FROM Customer c WHERE c.employee.id = :employeeId AND (:dealerId IS NULL OR c.dealer.id = :dealerId) AND c.isDeleted = false")
    List<Customer> findByEmployeeIdAndDealerId(@Param("employeeId") Long employeeId, @Param("dealerId") Long dealerId);

    /**
     * Find customer by phone and dealer
     */
    @Query("SELECT c FROM Customer c WHERE c.phone = :phone AND (:dealerId IS NULL OR c.dealer.id = :dealerId) AND c.isDeleted = false")
    Optional<Customer> findByPhoneAndDealerId(@Param("phone") String phone, @Param("dealerId") Long dealerId);

    /**
     * Find customer by email and dealer
     */
    @Query("SELECT c FROM Customer c WHERE c.email = :email AND (:dealerId IS NULL OR c.dealer.id = :dealerId) AND c.isDeleted = false")
    Optional<Customer> findByEmailAndDealerId(@Param("email") String email, @Param("dealerId") Long dealerId);

    /**
     * Search customers by name within dealer
     */
    @Query("SELECT c FROM Customer c WHERE (:dealerId IS NULL OR c.dealer.id = :dealerId) AND " +
           "(LOWER(c.firstName) LIKE LOWER(CONCAT('%', :name, '%')) OR " +
           "LOWER(c.lastName) LIKE LOWER(CONCAT('%', :name, '%'))) AND c.isDeleted = false")
    List<Customer> searchByNameAndDealerId(@Param("name") String name, @Param("dealerId") Long dealerId);

    /**
     * Check if customer code exists for dealer
     */
    @Query("SELECT COUNT(c) > 0 FROM Customer c WHERE c.customerCode = :code AND (:dealerId IS NULL OR c.dealer.id = :dealerId)")
    boolean existsByCustomerCodeAndDealerId(@Param("code") String code, @Param("dealerId") Long dealerId);

    /**
     * Count customers by dealer
     */
    @Query("SELECT COUNT(c) FROM Customer c WHERE (:dealerId IS NULL OR c.dealer.id = :dealerId) AND c.isDeleted = false")
    long countByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Find unassigned customers (no employee assigned)
     */
    @Query("SELECT c FROM Customer c WHERE (:dealerId IS NULL OR c.dealer.id = :dealerId) AND c.employee IS NULL AND c.isDeleted = false")
    List<Customer> findUnassignedByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Count customers by employee
     */
    @Query("SELECT COUNT(c) FROM Customer c WHERE c.employee.id = :employeeId AND (:dealerId IS NULL OR c.dealer.id = :dealerId) AND c.isDeleted = false")
    long countByEmployeeIdAndDealerId(@Param("employeeId") Long employeeId, @Param("dealerId") Long dealerId);

    /**
     * Search customers natively with pagination
     */
    @Query("SELECT c FROM Customer c WHERE (:dealerId IS NULL OR c.dealer.id = :dealerId) AND " +
           "(:employeeId IS NULL OR c.employee.id = :employeeId) AND c.isDeleted = false AND " +
           "(:search IS NULL OR LOWER(c.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.email) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.phone) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.city) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Customer> searchCustomersPaginated(
            @Param("dealerId") Long dealerId,
            @Param("employeeId") Long employeeId,
            @Param("search") String search,
            Pageable pageable
    );
}
