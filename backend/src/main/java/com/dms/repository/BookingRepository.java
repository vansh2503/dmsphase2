package com.dms.repository;

import com.dms.entity.Booking;
import com.dms.entity.enums.DeliveryStatus;
import com.dms.entity.enums.PaymentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Booking Repository - Data access for Booking entity
 * Multi-tenant: All queries filter by dealer_id
 */
@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    /**
     * Find booking by booking number
     */
    Optional<Booking> findByBookingNumber(String bookingNumber);

    /**
     * Find all bookings by dealer (multi-tenant)
     */
    @Query("SELECT b FROM Booking b WHERE b.dealer.id = :dealerId AND b.isDeleted = false")
    List<Booking> findByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Find all bookings by dealer (multi-tenant) - alternative method name
     */
    @Query("SELECT b FROM Booking b WHERE (:dealerId IS NULL OR b.dealer.id = :dealerId) AND b.isDeleted = false")
    List<Booking> findByDealerIdAndIsDeletedFalse(@Param("dealerId") Long dealerId);

    /**
     * Find all bookings by dealer with pagination
     */
    @Query("SELECT b FROM Booking b WHERE b.dealer.id = :dealerId AND b.isDeleted = false")
    Page<Booking> findByDealerId(@Param("dealerId") Long dealerId, Pageable pageable);

    /**
     * Find all bookings by dealer with pagination - alternative method name
     */
    @Query("SELECT b FROM Booking b WHERE b.dealer.id = :dealerId AND b.isDeleted = false")
    Page<Booking> findByDealerIdAndIsDeletedFalse(@Param("dealerId") Long dealerId, Pageable pageable);

    /**
     * Find bookings by customer
     */
    @Query("SELECT b FROM Booking b WHERE b.customer.id = :customerId AND b.dealer.id = :dealerId AND b.isDeleted = false")
    List<Booking> findByCustomerIdAndDealerId(@Param("customerId") Long customerId, @Param("dealerId") Long dealerId);

    /**
     * Find bookings by employee (sales person)
     */
    @Query("SELECT b FROM Booking b WHERE b.employee.id = :employeeId AND b.dealer.id = :dealerId AND b.isDeleted = false")
    List<Booking> findByEmployeeIdAndDealerId(@Param("employeeId") Long employeeId, @Param("dealerId") Long dealerId);

    /**
     * Find bookings by payment status and dealer
     */
    @Query("SELECT b FROM Booking b WHERE b.dealer.id = :dealerId AND b.paymentStatus = :status AND b.isDeleted = false")
    List<Booking> findByDealerIdAndPaymentStatus(@Param("dealerId") Long dealerId, @Param("status") PaymentStatus status);

    /**
     * Find bookings by payment status and dealer - alternative method name
     */
    @Query("SELECT b FROM Booking b WHERE b.dealer.id = :dealerId AND b.paymentStatus = :status AND b.isDeleted = false")
    List<Booking> findByDealerIdAndPaymentStatusAndIsDeletedFalse(@Param("dealerId") Long dealerId, @Param("status") PaymentStatus status);

    /**
     * Find bookings by delivery status and dealer
     */
    @Query("SELECT b FROM Booking b WHERE b.dealer.id = :dealerId AND b.deliveryStatus = :status AND b.isDeleted = false")
    List<Booking> findByDealerIdAndDeliveryStatus(@Param("dealerId") Long dealerId, @Param("status") DeliveryStatus status);

    /**
     * Find bookings by date range
     */
    @Query("SELECT b FROM Booking b WHERE b.dealer.id = :dealerId AND b.bookingDate BETWEEN :startDate AND :endDate AND b.isDeleted = false")
    List<Booking> findByDealerIdAndDateRange(@Param("dealerId") Long dealerId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    /**
     * Calculate total revenue by dealer
     */
    @Query("SELECT SUM(b.finalAmount) FROM Booking b WHERE b.dealer.id = :dealerId AND b.paymentStatus = 'PAID' AND b.isDeleted = false")
    BigDecimal calculateTotalRevenueByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Calculate revenue by date range
     */
    @Query("SELECT SUM(b.finalAmount) FROM Booking b WHERE b.dealer.id = :dealerId AND b.bookingDate BETWEEN :startDate AND :endDate AND b.paymentStatus = 'PAID' AND b.isDeleted = false")
    BigDecimal calculateRevenueByDateRange(@Param("dealerId") Long dealerId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    /**
     * Count bookings by dealer
     */
    @Query("SELECT COUNT(b) FROM Booking b WHERE b.dealer.id = :dealerId AND b.isDeleted = false")
    long countByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Count bookings by payment status
     */
    @Query("SELECT COUNT(b) FROM Booking b WHERE b.dealer.id = :dealerId AND b.paymentStatus = :status AND b.isDeleted = false")
    long countByDealerIdAndPaymentStatus(@Param("dealerId") Long dealerId, @Param("status") PaymentStatus status);

    /**
     * Find pending deliveries
     */
    @Query("SELECT b FROM Booking b WHERE b.dealer.id = :dealerId AND b.deliveryStatus = 'PENDING' AND b.paymentStatus = 'PAID' AND b.isDeleted = false")
    List<Booking> findPendingDeliveriesByDealerId(@Param("dealerId") Long dealerId);

    /**
     * Check if booking number exists
     */
    /**
     * Calculate total system revenue (Admin)
     */
    @Query("SELECT SUM(b.finalAmount) FROM Booking b WHERE b.paymentStatus = 'PAID' AND b.isDeleted = false")
    BigDecimal calculateTotalRevenueSystemWide();

    /**
     * Count pending bookings (system-wide for Admin)
     */
    @Query("SELECT COUNT(b) FROM Booking b WHERE b.paymentStatus IN ('PENDING', 'PARTIAL') AND b.isDeleted = false")
    long countPendingBookings();

    /**
     * Count bookings by employee
     */
    @Query("SELECT COUNT(b) FROM Booking b WHERE b.employee.id = :employeeId AND b.dealer.id = :dealerId AND b.isDeleted = false")
    long countByEmployeeIdAndDealerId(@Param("employeeId") Long employeeId, @Param("dealerId") Long dealerId);

    /**
     * Search bookings natively with pagination
     */
    @Query("SELECT b FROM Booking b WHERE (:dealerId IS NULL OR b.dealer.id = :dealerId) AND b.isDeleted = false AND " +
           "(:search IS NULL OR LOWER(b.bookingNumber) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(b.customer.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(b.customer.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(b.car.masterCar.brand) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(b.car.masterCar.model) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(b.employee.firstName) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Booking> searchBookingsPaginated(
            @Param("dealerId") Long dealerId,
            @Param("search") String search,
            Pageable pageable
    );

    /**
     * Check if a booking already exists for a lead to prevent duplicates
     */
    boolean existsByLeadIdAndIsDeletedFalse(Long leadId);
}
