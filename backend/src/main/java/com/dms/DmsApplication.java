package com.dms;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Car Dealership Management System (DMS)
 * Main Application Entry Point
 * 
 * @author Senior Software Architect
 * @version 1.0
 * 
 * Note: @EnableJpaAuditing is configured in JpaAuditingConfig.java
 */
@SpringBootApplication
@EnableScheduling
@EnableCaching
public class DmsApplication {

    public static void main(String[] args) {
        SpringApplication.run(DmsApplication.class, args);
        System.out.println("🚀 DMS Application Started Successfully!");
        System.out.println("📍 Server running on: http://localhost:8080");
        System.out.println("📚 API Documentation: http://localhost:8080/swagger-ui.html");
    }
}
