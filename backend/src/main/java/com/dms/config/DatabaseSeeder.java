package com.dms.config;

import com.dms.entity.enums.Role;
import com.dms.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DatabaseSeeder implements CommandLineRunner {

    private final UserService userService;

    @Override
    public void run(String... args) {
        log.info("DatabaseSeeder: Checking admin user...");
        
        // Ensure admin user exists with correct password
        if (!userService.emailExists("admin@dms.in")) {
            userService.createUser("admin@dms.in", "password123", Role.ADMIN);
            log.info("✅ Created admin user: admin@dms.in / password123");
        } else {
            log.info("ℹ️  Admin user already exists");
        }
    }
}
