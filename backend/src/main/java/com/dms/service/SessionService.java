package com.dms.service;

import com.dms.entity.User;
import com.dms.entity.UserSession;
import com.dms.exception.UnauthorizedException;
import com.dms.repository.UserRepository;
import com.dms.repository.UserSessionRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Service for managing user sessions
 * Provides session tracking, validation, and cleanup
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class SessionService {

    private final UserSessionRepository sessionRepository;
    private final UserRepository userRepository;

    /**
     * Create a new session
     */
    @Transactional
    public UserSession createSession(Long userId, String token, HttpServletRequest request, long expirationMs) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        LocalDateTime expiresAt = LocalDateTime.now().plusSeconds(expirationMs / 1000);

        UserSession session = UserSession.builder()
                .user(user)
                .sessionToken(token)
                .deviceInfo(extractDeviceInfo(request))
                .ipAddress(getClientIpAddress(request))
                .loginTime(LocalDateTime.now())
                .lastActivity(LocalDateTime.now())
                .expiresAt(expiresAt)
                .isActive(true)
                .build();

        UserSession savedSession = sessionRepository.save(session);
        log.info("Session created for user: {} from IP: {}", userId, session.getIpAddress());
        
        return savedSession;
    }

    /**
     * Validate session by token
     */
    @Transactional(readOnly = true)
    public boolean isSessionValid(String token) {
        return sessionRepository.findActiveSessionByToken(token, LocalDateTime.now()).isPresent();
    }

    /**
     * Get session by token
     */
    @Transactional(readOnly = true)
    public UserSession getSessionByToken(String token) {
        return sessionRepository.findActiveSessionByToken(token, LocalDateTime.now())
                .orElseThrow(() -> new UnauthorizedException("Invalid or expired session"));
    }

    /**
     * Update session activity
     */
    @Transactional
    public void updateSessionActivity(String token) {
        sessionRepository.findBySessionToken(token).ifPresent(session -> {
            session.setLastActivity(LocalDateTime.now());
            sessionRepository.save(session);
        });
    }

    /**
     * Get active sessions for user
     */
    @Transactional(readOnly = true)
    public List<UserSession> getActiveSessionsForUser(Long userId) {
        return sessionRepository.findActiveSessionsByUserId(userId, LocalDateTime.now());
    }

    /**
     * Count active sessions for user
     */
    @Transactional(readOnly = true)
    public Long countActiveSessionsForUser(Long userId) {
        return sessionRepository.countActiveSessionsByUserId(userId, LocalDateTime.now());
    }

    /**
     * Invalidate specific session (logout)
     */
    @Transactional
    public void invalidateSession(String token) {
        int updated = sessionRepository.invalidateSession(token, LocalDateTime.now());
        if (updated > 0) {
            log.info("Session invalidated: {}", token.substring(0, Math.min(20, token.length())));
        }
    }

    /**
     * Invalidate all sessions for user (logout from all devices)
     */
    @Transactional
    public int invalidateAllUserSessions(Long userId) {
        int count = sessionRepository.invalidateAllUserSessions(userId, LocalDateTime.now());
        log.info("Invalidated {} sessions for user: {}", count, userId);
        return count;
    }

    /**
     * Get all sessions for user (including inactive)
     */
    @Transactional(readOnly = true)
    public List<UserSession> getAllSessionsForUser(Long userId) {
        return sessionRepository.findByUserIdOrderByLoginTimeDesc(userId);
    }

    /**
     * Get recent logins
     */
    @Transactional(readOnly = true)
    public List<UserSession> getRecentLogins(int hours) {
        LocalDateTime since = LocalDateTime.now().minusHours(hours);
        return sessionRepository.findRecentLogins(since);
    }

    /**
     * Get session statistics
     */
    @Transactional(readOnly = true)
    public Long countActiveSessions() {
        return sessionRepository.countActiveSessions(LocalDateTime.now());
    }

    @Transactional(readOnly = true)
    public Long countActiveUsers() {
        return sessionRepository.countActiveUsers(LocalDateTime.now());
    }

    /**
     * Scheduled task to clean up expired sessions
     * Runs every hour
     */
    @Scheduled(cron = "0 0 * * * *") // Every hour
    @Transactional
    public void cleanupExpiredSessions() {
        int deactivated = sessionRepository.deactivateExpiredSessions(LocalDateTime.now());
        if (deactivated > 0) {
            log.info("Deactivated {} expired sessions", deactivated);
        }
    }

    /**
     * Scheduled task to delete old sessions
     * Runs daily at 2 AM
     */
    @Scheduled(cron = "0 0 2 * * *") // Daily at 2 AM
    @Transactional
    public void deleteOldSessions() {
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(30); // Keep 30 days
        int deleted = sessionRepository.deleteOldSessions(cutoffDate);
        if (deleted > 0) {
            log.info("Deleted {} old sessions", deleted);
        }
    }

    /**
     * Extract device info from request
     */
    private String extractDeviceInfo(HttpServletRequest request) {
        String userAgent = request.getHeader("User-Agent");
        if (userAgent == null) {
            return "Unknown Device";
        }

        // Simple device detection
        if (userAgent.contains("Mobile")) {
            return "Mobile Device";
        } else if (userAgent.contains("Tablet")) {
            return "Tablet";
        } else if (userAgent.contains("Windows")) {
            return "Windows PC";
        } else if (userAgent.contains("Mac")) {
            return "Mac";
        } else if (userAgent.contains("Linux")) {
            return "Linux";
        }

        return "Unknown Device";
    }

    /**
     * Extract client IP address
     */
    private String getClientIpAddress(HttpServletRequest request) {
        String[] headers = {
                "X-Forwarded-For",
                "Proxy-Client-IP",
                "WL-Proxy-Client-IP",
                "HTTP_X_FORWARDED_FOR",
                "HTTP_CLIENT_IP",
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
