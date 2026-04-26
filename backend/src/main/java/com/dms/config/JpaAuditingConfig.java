package com.dms.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * JPA Auditing Configuration
 * Enables automatic population of audit fields in entities
 * 
 * Configuration:
 * - Enables JPA Auditing
 * - Sets the AuditorAware bean for @CreatedBy and @LastModifiedBy
 * - Enables date/time auditing for @CreatedDate and @LastModifiedDate
 * 
 * Note: The auditorAwareImpl bean is provided by AuditorAwareImpl class
 * which is annotated with @Component
 */
@Configuration
@EnableJpaAuditing(auditorAwareRef = "auditorAwareImpl")
public class JpaAuditingConfig {
}
