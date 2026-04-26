package com.dms.config;

import com.dms.filter.IdempotencyFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Filter Configuration
 * Registers custom filters with Spring Boot
 */
@Configuration
@RequiredArgsConstructor
public class FilterConfig {

    private final IdempotencyFilter idempotencyFilter;

    @Bean
    public FilterRegistrationBean<IdempotencyFilter> idempotencyFilterRegistration() {
        FilterRegistrationBean<IdempotencyFilter> registration = new FilterRegistrationBean<>();
        registration.setFilter(idempotencyFilter);
        registration.addUrlPatterns("/api/v1/*");
        registration.setOrder(1);
        registration.setName("idempotencyFilter");
        return registration;
    }
}
