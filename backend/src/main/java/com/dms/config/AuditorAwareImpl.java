package com.dms.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.AuditorAware;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Optional;

/**
 * Auditor Aware Implementation
 * Provides the current authenticated user's email for audit fields
 * 
 * This class is used by Spring Data JPA to automatically populate
 * the @CreatedBy and @LastModifiedBy fields in entities
 * 
 * Returns:
 * - User's email if authenticated
 * - "system" if no authentication context (e.g., database seeding)
 */
@Component("auditorAwareImpl")
@Slf4j
public class AuditorAwareImpl implements AuditorAware<String> {

    @Override
    public Optional<String> getCurrentAuditor() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            
            // If no authentication or not authenticated, return "system"
            if (authentication == null || !authentication.isAuthenticated()) {
                log.debug("No authentication context found, using 'system' as auditor");
                return Optional.of("system");
            }
            
            // If authenticated as anonymous user, return "system"
            if ("anonymousUser".equals(authentication.getPrincipal())) {
                log.debug("Anonymous user detected, using 'system' as auditor");
                return Optional.of("system");
            }
            
            // Get the username (email) from authentication
            String username = authentication.getName();
            log.debug("Current auditor: {}", username);
            return Optional.of(username);
            
        } catch (Exception e) {
            log.error("Error getting current auditor, defaulting to 'system'", e);
            return Optional.of("system");
        }
    }
}
