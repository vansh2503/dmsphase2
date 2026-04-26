package com.dms.controller;

import com.dms.dto.response.ApiResponse;
import com.dms.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

/**
 * Admin User Management Controller
 * Handles admin-only user operations (unlock, expiry, etc.)
 */
@RestController
@RequestMapping("/api/v1/admin/users")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Admin User Management", description = "Admin operations for user management")
@SecurityRequirement(name = "Bearer Authentication")
public class AdminUserController {

    private final UserService userService;

    /**
     * Unlock user account (remove lockout)
     */
    @PostMapping("/{id}/unlock")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Unlock user account", description = "Remove account lockout for a user")
    public ResponseEntity<ApiResponse<String>> unlockAccount(@PathVariable Long id) {
        log.info("Admin unlocking account for user ID: {}", id);
        
        userService.unlockAccount(id);
        
        return ResponseEntity.ok(ApiResponse.<String>builder()
                .success(true)
                .message("Account unlocked successfully")
                .data("User ID: " + id)
                .build());
    }

    /**
     * Set account expiry date
     */
    @PatchMapping("/{id}/expiry")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Set account expiry date", description = "Set or update account expiration date")
    public ResponseEntity<ApiResponse<String>> setExpiryDate(
            @PathVariable Long id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate expiryDate) {
        
        log.info("Admin setting expiry date for user ID: {} to {}", id, expiryDate);
        
        userService.setExpiryDate(id, expiryDate);
        
        String message = expiryDate == null 
            ? "Account expiry removed (never expires)" 
            : "Account expiry set to " + expiryDate;
        
        return ResponseEntity.ok(ApiResponse.<String>builder()
                .success(true)
                .message(message)
                .data("User ID: " + id)
                .build());
    }

    /**
     * Reset failed login attempts
     */
    @PostMapping("/{id}/reset-attempts")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Reset failed login attempts", description = "Reset failed login attempt counter to zero")
    public ResponseEntity<ApiResponse<String>> resetFailedAttempts(@PathVariable Long id) {
        log.info("Admin resetting failed login attempts for user ID: {}", id);
        
        userService.resetFailedAttempts(id);
        
        return ResponseEntity.ok(ApiResponse.<String>builder()
                .success(true)
                .message("Failed login attempts reset successfully")
                .data("User ID: " + id)
                .build());
    }

    /**
     * Add role to user (for employees with multiple roles)
     */
    @PostMapping("/{id}/roles/{role}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Add role to user", description = "Add an additional role to a user (typically for employees)")
    public ResponseEntity<ApiResponse<String>> addRole(
            @PathVariable Long id,
            @PathVariable String role) {
        
        log.info("Admin adding role {} to user ID: {}", role, id);
        
        userService.addRoleToUser(id, role);
        
        return ResponseEntity.ok(ApiResponse.<String>builder()
                .success(true)
                .message("Role added successfully")
                .data("User ID: " + id + ", Role: " + role)
                .build());
    }

    /**
     * Remove role from user
     */
    @DeleteMapping("/{id}/roles/{role}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Remove role from user", description = "Remove a role from a user")
    public ResponseEntity<ApiResponse<String>> removeRole(
            @PathVariable Long id,
            @PathVariable String role) {
        
        log.info("Admin removing role {} from user ID: {}", role, id);
        
        userService.removeRoleFromUser(id, role);
        
        return ResponseEntity.ok(ApiResponse.<String>builder()
                .success(true)
                .message("Role removed successfully")
                .data("User ID: " + id + ", Role: " + role)
                .build());
    }

    /**
     * Get user roles
     */
    @GetMapping("/{id}/roles")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get user roles", description = "Get all roles assigned to a user")
    public ResponseEntity<ApiResponse<java.util.Set<String>>> getUserRoles(@PathVariable Long id) {
        log.info("Admin getting roles for user ID: {}", id);
        
        java.util.Set<String> roles = userService.getUserRoles(id);
        
        return ResponseEntity.ok(ApiResponse.<java.util.Set<String>>builder()
                .success(true)
                .message("User roles retrieved successfully")
                .data(roles)
                .build());
    }
}
