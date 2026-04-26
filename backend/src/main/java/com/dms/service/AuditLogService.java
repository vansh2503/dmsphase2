package com.dms.service;

import com.dms.entity.AuditLog;
import com.dms.entity.Dealer;
import com.dms.entity.User;
import com.dms.repository.AuditLogRepository;
import com.dms.repository.DealerRepository;
import com.dms.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Service for managing audit logs
 * Provides comprehensive activity tracking for compliance and security
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;
    private final DealerRepository dealerRepository;
    private final ObjectMapper objectMapper;

    /**
     * Log an action asynchronously
     */
    @Async
    @Transactional
    public void logAction(Long userId, Long dealerId, String action, String entityType, 
                         Long entityId, Object oldValue, Object newValue, 
                         HttpServletRequest request, Integer statusCode, String errorMessage) {
        try {
            User user = userId != null ? userRepository.findById(userId).orElse(null) : null;
            Dealer dealer = dealerId != null ? dealerRepository.findById(dealerId).orElse(null) : null;

            AuditLog auditLog = AuditLog.builder()
                    .user(user)
                    .dealer(dealer)
                    .action(action)
                    .entityType(entityType)
                    .entityId(entityId)
                    .oldValue(oldValue != null ? objectMapper.writeValueAsString(oldValue) : null)
                    .newValue(newValue != null ? objectMapper.writeValueAsString(newValue) : null)
                    .ipAddress(getClientIpAddress(request))
                    .userAgent(request.getHeader("User-Agent"))
                    .requestMethod(request.getMethod())
                    .requestUrl(request.getRequestURI())
                    .statusCode(statusCode)
                    .errorMessage(errorMessage)
                    .build();

            auditLogRepository.save(auditLog);
            log.debug("Audit log created: {} - {} - {}", action, entityType, entityId);
        } catch (Exception e) {
            log.error("Failed to create audit log", e);
        }
    }

    /**
     * Simplified log action
     */
    @Async
    @Transactional
    public void logAction(Long userId, String action, String entityType, Long entityId, HttpServletRequest request) {
        logAction(userId, null, action, entityType, entityId, null, null, request, 200, null);
    }

    /**
     * Get audit logs by user
     */
    @Transactional(readOnly = true)
    public Page<AuditLog> getAuditLogsByUser(Long userId, Pageable pageable) {
        return auditLogRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
    }

    /**
     * Get audit logs by dealer (multi-tenant)
     */
    @Transactional(readOnly = true)
    public Page<AuditLog> getAuditLogsByDealer(Long dealerId, Pageable pageable) {
        return auditLogRepository.findByDealerIdOrderByCreatedAtDesc(dealerId, pageable);
    }

    /**
     * Get audit logs by action
     */
    @Transactional(readOnly = true)
    public Page<AuditLog> getAuditLogsByAction(String action, Pageable pageable) {
        return auditLogRepository.findByActionOrderByCreatedAtDesc(action, pageable);
    }

    /**
     * Get audit logs by entity
     */
    @Transactional(readOnly = true)
    public List<AuditLog> getAuditLogsByEntity(String entityType, Long entityId) {
        return auditLogRepository.findByEntityTypeAndEntityIdOrderByCreatedAtDesc(entityType, entityId);
    }

    /**
     * Get audit logs by date range
     */
    @Transactional(readOnly = true)
    public Page<AuditLog> getAuditLogsByDateRange(LocalDateTime startDate, LocalDateTime endDate, Pageable pageable) {
        return auditLogRepository.findByDateRange(startDate, endDate, pageable);
    }

    /**
     * Get failed actions
     */
    @Transactional(readOnly = true)
    public Page<AuditLog> getFailedActions(Pageable pageable) {
        return auditLogRepository.findFailedActions(pageable);
    }

    /**
     * Get recent activity
     */
    @Transactional(readOnly = true)
    public List<AuditLog> getRecentActivity(int hours) {
        LocalDateTime since = LocalDateTime.now().minusHours(hours);
        return auditLogRepository.findRecentActivity(since);
    }

    /**
     * Get statistics
     */
    @Transactional(readOnly = true)
    public Long countByAction(String action) {
        return auditLogRepository.countByAction(action);
    }

    @Transactional(readOnly = true)
    public Long countByUser(Long userId) {
        return auditLogRepository.countByUserId(userId);
    }

    @Transactional(readOnly = true)
    public Long countByDealer(Long dealerId) {
        return auditLogRepository.countByDealerId(dealerId);
    }

    /**
     * Extract client IP address from request
     */
    private String getClientIpAddress(HttpServletRequest request) {
        String[] headers = {
                "X-Forwarded-For",
                "Proxy-Client-IP",
                "WL-Proxy-Client-IP",
                "HTTP_X_FORWARDED_FOR",
                "HTTP_X_FORWARDED",
                "HTTP_X_CLUSTER_CLIENT_IP",
                "HTTP_CLIENT_IP",
                "HTTP_FORWARDED_FOR",
                "HTTP_FORWARDED",
                "HTTP_VIA",
                "REMOTE_ADDR"
        };

        for (String header : headers) {
            String ip = request.getHeader(header);
            if (ip != null && !ip.isEmpty() && !"unknown".equalsIgnoreCase(ip)) {
                return ip.split(",")[0].trim();
            }
        }

        return request.getRemoteAddr();
    }
}
