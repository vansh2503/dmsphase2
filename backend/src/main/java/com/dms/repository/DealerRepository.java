package com.dms.repository;

import com.dms.entity.Dealer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Dealer Repository - Data access for Dealer entity
 */
@Repository
public interface DealerRepository extends JpaRepository<Dealer, Long> {

    /**
     * Find dealer by user ID
     */
    Optional<Dealer> findByUserId(Long userId);

    /**
     * Find dealer by dealer code
     */
    Optional<Dealer> findByDealerCode(String dealerCode);

    /**
     * Check if dealer code exists
     */
    boolean existsByDealerCode(String dealerCode);

    /**
     * Find all active dealers (not deleted)
     */
    @Query("SELECT d FROM Dealer d WHERE d.isDeleted = false")
    List<Dealer> findAllActive();

    /**
     * Find active dealers by city
     */
    @Query("SELECT d FROM Dealer d WHERE d.city = :city AND d.isActive = true AND d.isDeleted = false")
    List<Dealer> findActiveDealersByCity(@Param("city") String city);

    /**
     * Find dealer by business name
     */
    @Query("SELECT d FROM Dealer d WHERE d.businessName LIKE %:name% AND d.isDeleted = false")
    List<Dealer> findByBusinessNameContaining(@Param("name") String name);

    /**
     * Count active dealers
     */
    @Query("SELECT COUNT(d) FROM Dealer d WHERE d.isActive = true AND d.isDeleted = false")
    long countActiveDealers();
    
    /**
     * Count inactive dealers
     */
    @Query("SELECT COUNT(d) FROM Dealer d WHERE d.isActive = false AND d.isDeleted = false")
    long countInactiveDealers();
    
    /**
     * Count total dealers (not deleted)
     */
    @Query("SELECT COUNT(d) FROM Dealer d WHERE d.isDeleted = false")
    long countTotalDealers();

    /**
     * Search dealers natively with pagination
     */
    @Query("SELECT d FROM Dealer d WHERE d.isDeleted = false AND " +
           "(:isActive IS NULL OR d.isActive = :isActive) AND " +
           "(:search IS NULL OR LOWER(d.businessName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(d.contactPerson) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(d.city) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Dealer> searchDealersPaginated(
            @Param("isActive") Boolean isActive, 
            @Param("search") String search, 
            Pageable pageable
    );
}
