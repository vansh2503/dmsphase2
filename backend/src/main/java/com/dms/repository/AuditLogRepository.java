package com.dms.repository;

import com.dms.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Repository for AuditLog entity
 * Provides methods to query audit logs for compliance and security monitoring
 */
@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    // Find by user
    List<AuditLog> findByUserIdOrderByCreatedAtDesc(Long userId);
    Page<AuditLog> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    // Find by dealer (multi-tenant)
    List<AuditLog> findByDealerIdOrderByCreatedAtDesc(Long dealerId);
    Page<AuditLog> findByDealerIdOrderByCreatedAtDesc(Long dealerId, Pageable pageable);

    // Find by action
    List<AuditLog> findByActionOrderByCreatedAtDesc(String action);
    Page<AuditLog> findByActionOrderByCreatedAtDesc(String action, Pageable pageable);

    // Find by entity type
    List<AuditLog> findByEntityTypeOrderByCreatedAtDesc(String entityType);
    Page<AuditLog> findByEntityTypeOrderByCreatedAtDesc(String entityType, Pageable pageable);

    // Find by entity type and ID
    List<AuditLog> findByEntityTypeAndEntityIdOrderByCreatedAtDesc(String entityType, Long entityId);

    // Find by date range
    @Query("SELECT a FROM AuditLog a WHERE a.createdAt BETWEEN :startDate AND :endDate ORDER BY a.createdAt DESC")
    List<AuditLog> findByDateRange(@Param("startDate") LocalDateTime startDate, 
                                    @Param("endDate") LocalDateTime endDate);

    @Query("SELECT a FROM AuditLog a WHERE a.createdAt BETWEEN :startDate AND :endDate ORDER BY a.createdAt DESC")
    Page<AuditLog> findByDateRange(@Param("startDate") LocalDateTime startDate, 
                                    @Param("endDate") LocalDateTime endDate, 
                                    Pageable pageable);

    // Find by user and date range
    @Query("SELECT a FROM AuditLog a WHERE a.user.id = :userId AND a.createdAt BETWEEN :startDate AND :endDate ORDER BY a.createdAt DESC")
    List<AuditLog> findByUserAndDateRange(@Param("userId") Long userId,
                                           @Param("startDate") LocalDateTime startDate,
                                           @Param("endDate") LocalDateTime endDate);

    // Find by dealer and date range (multi-tenant)
    @Query("SELECT a FROM AuditLog a WHERE a.dealer.id = :dealerId AND a.createdAt BETWEEN :startDate AND :endDate ORDER BY a.createdAt DESC")
    List<AuditLog> findByDealerAndDateRange(@Param("dealerId") Long dealerId,
                                             @Param("startDate") LocalDateTime startDate,
                                             @Param("endDate") LocalDateTime endDate);

    // Find failed actions (errors)
    @Query("SELECT a FROM AuditLog a WHERE a.errorMessage IS NOT NULL ORDER BY a.createdAt DESC")
    List<AuditLog> findFailedActions();

    @Query("SELECT a FROM AuditLog a WHERE a.errorMessage IS NOT NULL ORDER BY a.createdAt DESC")
    Page<AuditLog> findFailedActions(Pageable pageable);

    // Find by IP address
    List<AuditLog> findByIpAddressOrderByCreatedAtDesc(String ipAddress);

    // Statistics
    @Query("SELECT COUNT(a) FROM AuditLog a WHERE a.action = :action")
    Long countByAction(@Param("action") String action);

    @Query("SELECT COUNT(a) FROM AuditLog a WHERE a.user.id = :userId")
    Long countByUserId(@Param("userId") Long userId);

    @Query("SELECT COUNT(a) FROM AuditLog a WHERE a.dealer.id = :dealerId")
    Long countByDealerId(@Param("dealerId") Long dealerId);

    // Recent activity
    @Query("SELECT a FROM AuditLog a WHERE a.createdAt >= :since ORDER BY a.createdAt DESC")
    List<AuditLog> findRecentActivity(@Param("since") LocalDateTime since);
}
