package com.dms.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/**
 * Utility to generate BCrypt password hashes
 * Run this class to generate hashes for seed data
 */
public class PasswordHashGenerator {
    
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        
        String password = "Admin@123";
        String hash = encoder.encode(password);
        
        System.out.println("Password: " + password);
        System.out.println("BCrypt Hash: " + hash);
        System.out.println();
        
        // Test the common hash from seed data
        String testHash = "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi";
        System.out.println("Testing seed data hash: " + testHash);
        System.out.println("Matches 'Admin@123': " + encoder.matches(password, testHash));
        System.out.println("Matches 'password': " + encoder.matches("password", testHash));
        System.out.println("Matches 'secret': " + encoder.matches("secret", testHash));
    }
}
