package com.dms.repository;

import com.dms.entity.TestDrive;
import com.dms.entity.enums.TestDriveStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

/**
 * TestDrive Repository - Data access for TestDrive entity
 * Multi-tenant: All queries filter by dealer_id
 */
@Repository
public interface TestDriveRepository extends JpaRepository<TestDrive, Long> {

    /**
     * Find all test drives by dealer (multi-tenant)
     */
    @Query("SELECT t FROM TestDrive t WHERE t.dealer.id = :dealerId AND t.isDeleted = false")
    List<TestDrive> findByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Find all test drives by dealer (multi-tenant) - alternative method name
     */
    @Query("SELECT t FROM TestDrive t WHERE (:dealerId IS NULL OR t.dealer.id = :dealerId) AND t.isDeleted = false")
    List<TestDrive> findByDealerIdAndIsDeletedFalse(@Param("dealerId") Long dealerId);

    /**
     * Find all test drives by dealer with pagination
     */
    @Query("SELECT t FROM TestDrive t WHERE t.dealer.id = :dealerId AND t.isDeleted = false")
    Page<TestDrive> findByDealerId(@Param("dealerId") Long dealerId, Pageable pageable);

    /**
     * Find all test drives by dealer with pagination - alternative method name
     */
    @Query("SELECT t FROM TestDrive t WHERE t.dealer.id = :dealerId AND t.isDeleted = false")
    Page<TestDrive> findByDealerIdAndIsDeletedFalse(@Param("dealerId") Long dealerId, Pageable pageable);

    /**
     * Find test drives by customer
     */
    @Query("SELECT t FROM TestDrive t WHERE t.customer.id = :customerId AND t.dealer.id = :dealerId AND t.isDeleted = false")
    List<TestDrive> findByCustomerIdAndDealerId(@Param("customerId") Long customerId, @Param("dealerId") Long dealerId);

    /**
     * Find test drives by employee
     */
    @Query("SELECT t FROM TestDrive t WHERE t.employee.id = :employeeId AND t.dealer.id = :dealerId AND t.isDeleted = false")
    List<TestDrive> findByEmployeeIdAndDealerId(@Param("employeeId") Long employeeId, @Param("dealerId") Long dealerId);

    /**
     * Find test drives by car
     */
    @Query("SELECT t FROM TestDrive t WHERE t.car.id = :carId AND t.dealer.id = :dealerId AND t.isDeleted = false")
    List<TestDrive> findByCarIdAndDealerId(@Param("carId") Long carId, @Param("dealerId") Long dealerId);

    /**
     * Find test drives by status and dealer
     */
    @Query("SELECT t FROM TestDrive t WHERE t.dealer.id = :dealerId AND t.status = :status AND t.isDeleted = false")
    List<TestDrive> findByDealerIdAndStatus(@Param("dealerId") Long dealerId, @Param("status") TestDriveStatus status);

    /**
     * Find test drives by status and dealer - alternative method name
     */
    @Query("SELECT t FROM TestDrive t WHERE t.dealer.id = :dealerId AND t.status = :status AND t.isDeleted = false")
    List<TestDrive> findByDealerIdAndStatusAndIsDeletedFalse(@Param("dealerId") Long dealerId, @Param("status") TestDriveStatus status);

    /**
     * Find test drives by date and dealer
     */
    @Query("SELECT t FROM TestDrive t WHERE t.dealer.id = :dealerId AND t.scheduledDate = :date AND t.isDeleted = false")
    List<TestDrive> findByDealerIdAndScheduledDate(@Param("dealerId") Long dealerId, @Param("date") LocalDate date);

    /**
     * Find upcoming test drives (scheduled status, future dates)
     */
    @Query("SELECT t FROM TestDrive t WHERE t.dealer.id = :dealerId AND t.status = 'SCHEDULED' AND t.scheduledDate >= :today AND t.isDeleted = false ORDER BY t.scheduledDate, t.scheduledTime")
    List<TestDrive> findUpcomingByDealerId(@Param("dealerId") Long dealerId, @Param("today") LocalDate today);

    /**
     * Find test drives by date range
     */
    @Query("SELECT t FROM TestDrive t WHERE t.dealer.id = :dealerId AND t.scheduledDate BETWEEN :startDate AND :endDate AND t.isDeleted = false")
    List<TestDrive> findByDealerIdAndDateRange(@Param("dealerId") Long dealerId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    /**
     * Count test drives by dealer
     */
    @Query("SELECT COUNT(t) FROM TestDrive t WHERE t.dealer.id = :dealerId AND t.isDeleted = false")
    long countByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Count test drives by status and dealer
     */
    @Query("SELECT COUNT(t) FROM TestDrive t WHERE t.dealer.id = :dealerId AND t.status = :status AND t.isDeleted = false")
    long countByDealerIdAndStatus(@Param("dealerId") Long dealerId, @Param("status") TestDriveStatus status);

    /**
     * Find upcoming test drives by employee
     */
    @Query("SELECT t FROM TestDrive t WHERE t.employee.id = :employeeId AND t.dealer.id = :dealerId AND t.status = 'SCHEDULED' AND t.scheduledDate >= :today AND t.isDeleted = false ORDER BY t.scheduledDate, t.scheduledTime")
    List<TestDrive> findUpcomingByEmployeeIdAndDealerId(@Param("employeeId") Long employeeId, @Param("dealerId") Long dealerId, @Param("today") LocalDate today);

    /**
     * Count upcoming test drives by employee
     */
    @Query("SELECT COUNT(t) FROM TestDrive t WHERE t.employee.id = :employeeId AND t.dealer.id = :dealerId AND t.status = 'SCHEDULED' AND t.scheduledDate >= :today AND t.isDeleted = false")
    long countUpcomingByEmployeeIdAndDealerId(@Param("employeeId") Long employeeId, @Param("dealerId") Long dealerId, @Param("today") LocalDate today);

    /**
     * Search test drives natively with pagination
     */
    @Query("SELECT t FROM TestDrive t WHERE (:dealerId IS NULL OR t.dealer.id = :dealerId) AND t.isDeleted = false AND " +
           "(:search IS NULL OR LOWER(t.customer.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(t.customer.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(t.car.masterCar.brand) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(t.car.masterCar.model) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(t.employee.firstName) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<TestDrive> searchTestDrivesPaginated(
            @Param("dealerId") Long dealerId,
            @Param("search") String search,
            Pageable pageable
    );
}
