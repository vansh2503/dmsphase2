package com.dms.repository;

import com.dms.entity.Lead;
import com.dms.entity.enums.LeadStatus;
import com.dms.entity.enums.Priority;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Lead Repository - Data access for Lead entity
 * Multi-tenant: All queries filter by dealer_id
 */
@Repository
public interface LeadRepository extends JpaRepository<Lead, Long> {

    /**
     * Find all leads by dealer (multi-tenant)
     */
    @Query("SELECT l FROM Lead l WHERE l.dealer.id = :dealerId AND l.isDeleted = false")
    List<Lead> findByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Find all leads by dealer (multi-tenant) - alternative method name
     */
    @Query("SELECT l FROM Lead l WHERE (:dealerId IS NULL OR l.dealer.id = :dealerId) AND l.isDeleted = false")
    List<Lead> findByDealerIdAndIsDeletedFalse(@Param("dealerId") Long dealerId);

    /**
     * Find all leads by dealer with pagination
     */
    @Query("SELECT l FROM Lead l WHERE l.dealer.id = :dealerId AND l.isDeleted = false")
    Page<Lead> findByDealerId(@Param("dealerId") Long dealerId, Pageable pageable);

    /**
     * Find all leads by dealer with pagination - alternative method name
     */
    @Query("SELECT l FROM Lead l WHERE l.dealer.id = :dealerId AND l.isDeleted = false")
    Page<Lead> findByDealerIdAndIsDeletedFalse(@Param("dealerId") Long dealerId, Pageable pageable);

    /**
     * Find leads by employee (assigned leads)
     */
    @Query("SELECT l FROM Lead l WHERE l.employee.id = :employeeId AND l.dealer.id = :dealerId AND l.isDeleted = false")
    List<Lead> findByEmployeeIdAndDealerId(@Param("employeeId") Long employeeId, @Param("dealerId") Long dealerId);

    /**
     * Find leads by employee (assigned leads) - alternative method name
     */
    @Query("SELECT l FROM Lead l WHERE l.dealer.id = :dealerId AND l.employee.id = :employeeId AND l.isDeleted = false")
    List<Lead> findByDealerIdAndEmployeeIdAndIsDeletedFalse(@Param("dealerId") Long dealerId, @Param("employeeId") Long employeeId);

    /**
     * Find leads by customer
     */
    @Query("SELECT l FROM Lead l WHERE l.customer.id = :customerId AND l.dealer.id = :dealerId AND l.isDeleted = false")
    List<Lead> findByCustomerIdAndDealerId(@Param("customerId") Long customerId, @Param("dealerId") Long dealerId);

    /**
     * Find leads by customer - alternative method name
     */
    @Query("SELECT l FROM Lead l WHERE l.dealer.id = :dealerId AND l.customer.id = :customerId AND l.isDeleted = false")
    List<Lead> findByDealerIdAndCustomerIdAndIsDeletedFalse(@Param("dealerId") Long dealerId, @Param("customerId") Long customerId);

    /**
     * Find leads by status and dealer
     */
    @Query("SELECT l FROM Lead l WHERE l.dealer.id = :dealerId AND l.status = :status AND l.isDeleted = false")
    List<Lead> findByDealerIdAndStatus(@Param("dealerId") Long dealerId, @Param("status") LeadStatus status);

    /**
     * Find leads by status and dealer - alternative method name
     */
    @Query("SELECT l FROM Lead l WHERE l.dealer.id = :dealerId AND l.status = :status AND l.isDeleted = false")
    List<Lead> findByDealerIdAndStatusAndIsDeletedFalse(@Param("dealerId") Long dealerId, @Param("status") LeadStatus status);

    /**
     * Find leads by priority and dealer
     */
    @Query("SELECT l FROM Lead l WHERE l.dealer.id = :dealerId AND l.priority = :priority AND l.isDeleted = false")
    List<Lead> findByDealerIdAndPriority(@Param("dealerId") Long dealerId, @Param("priority") Priority priority);

    /**
     * Find active leads (not WON or LOST)
     */
    @Query("SELECT l FROM Lead l WHERE l.dealer.id = :dealerId AND l.status NOT IN ('WON', 'LOST') AND l.isDeleted = false")
    List<Lead> findActiveLeadsByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Find won leads (converted to sales)
     */
    @Query("SELECT l FROM Lead l WHERE l.dealer.id = :dealerId AND l.status = 'WON' AND l.isDeleted = false")
    List<Lead> findWonLeadsByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Count leads by status and dealer
     */
    @Query("SELECT COUNT(l) FROM Lead l WHERE l.dealer.id = :dealerId AND l.status = :status AND l.isDeleted = false")
    long countByDealerIdAndStatus(@Param("dealerId") Long dealerId, @Param("status") LeadStatus status);

    /**
     * Count leads by status and dealer - alternative method name
     */
    @Query("SELECT COUNT(l) FROM Lead l WHERE l.dealer.id = :dealerId AND l.status = :status AND l.isDeleted = false")
    long countByDealerIdAndStatusAndIsDeletedFalse(@Param("dealerId") Long dealerId, @Param("status") LeadStatus status);

    /**
     * Count leads by dealer
     */
    @Query("SELECT COUNT(l) FROM Lead l WHERE l.dealer.id = :dealerId AND l.isDeleted = false")
    long countByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Find unassigned leads (no employee)
     */
    @Query("SELECT l FROM Lead l WHERE l.dealer.id = :dealerId AND l.employee IS NULL AND l.isDeleted = false")
    List<Lead> findUnassignedByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Count active leads by dealer
     */
    @Query("SELECT COUNT(l) FROM Lead l WHERE l.dealer.id = :dealerId AND l.status NOT IN ('WON', 'LOST') AND l.isDeleted = false")
    long countActiveLeadsByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Count all active leads (system-wide)
     */
    @Query("SELECT COUNT(l) FROM Lead l WHERE l.status NOT IN ('WON', 'LOST') AND l.isDeleted = false")
    long countActiveLeads();

    /**
     * Count active leads by employee
     */
    @Query("SELECT COUNT(l) FROM Lead l WHERE l.employee.id = :employeeId AND l.dealer.id = :dealerId AND l.status NOT IN ('WON', 'LOST') AND l.isDeleted = false")
    long countActiveLeadsByEmployeeIdAndDealerId(@Param("employeeId") Long employeeId, @Param("dealerId") Long dealerId);

    /**
     * Search leads natively with pagination
     */
    @Query("SELECT l FROM Lead l WHERE (:dealerId IS NULL OR l.dealer.id = :dealerId) AND l.isDeleted = false AND " +
           "(:search IS NULL OR LOWER(l.customer.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(l.customer.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(l.car.masterCar.brand) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(l.car.masterCar.model) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(l.employee.firstName) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Lead> searchLeadsPaginated(
            @Param("dealerId") Long dealerId,
            @Param("search") String search,
            Pageable pageable
    );
}
