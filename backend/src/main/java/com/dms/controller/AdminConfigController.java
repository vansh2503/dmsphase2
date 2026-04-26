package com.dms.controller;

import com.dms.dto.response.ApiResponse;
import com.dms.entity.AppConfig;
import com.dms.entity.enums.ConfigScope;
import com.dms.entity.enums.ConfigType;
import com.dms.service.ConfigService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Admin Configuration Controller
 * Manages dynamic system configuration
 */
@RestController
@RequestMapping("/api/v1/admin/config")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Admin Configuration", description = "Dynamic configuration management")
@SecurityRequirement(name = "Bearer Authentication")
public class AdminConfigController {

    private final ConfigService configService;

    /**
     * Get all configurations
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all configurations", description = "Retrieve all active configurations")
    public ResponseEntity<ApiResponse<List<AppConfig>>> getAllConfigs() {
        log.info("Admin fetching all configurations");
        
        List<AppConfig> configs = configService.getAllActiveConfigs();
        
        return ResponseEntity.ok(ApiResponse.<List<AppConfig>>builder()
                .success(true)
                .message("Configurations retrieved successfully")
                .data(configs)
                .build());
    }

    /**
     * Get configuration by ID
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get configuration by ID")
    public ResponseEntity<ApiResponse<AppConfig>> getConfigById(@PathVariable Long id) {
        log.info("Admin fetching configuration: id={}", id);
        
        AppConfig config = configService.getConfigById(id);
        
        return ResponseEntity.ok(ApiResponse.<AppConfig>builder()
                .success(true)
                .message("Configuration retrieved successfully")
                .data(config)
                .build());
    }

    /**
     * Get configurations by scope
     */
    @GetMapping("/scope/{scope}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get configurations by scope")
    public ResponseEntity<ApiResponse<List<AppConfig>>> getConfigsByScope(@PathVariable ConfigScope scope) {
        log.info("Admin fetching configurations by scope: {}", scope);
        
        List<AppConfig> configs = configService.getConfigsByScope(scope);
        
        return ResponseEntity.ok(ApiResponse.<List<AppConfig>>builder()
                .success(true)
                .message("Configurations retrieved successfully")
                .data(configs)
                .build());
    }

    /**
     * Create or update configuration
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create or update configuration")
    public ResponseEntity<ApiResponse<AppConfig>> saveConfig(
            @RequestParam String key,
            @RequestParam String value,
            @RequestParam ConfigType type,
            @RequestParam(defaultValue = "SYSTEM") ConfigScope scope,
            @RequestParam(required = false) Long scopeId,
            @RequestParam(required = false) String description) {
        
        log.info("Admin saving configuration: key={}, scope={}", key, scope);
        
        AppConfig config = configService.saveConfig(key, value, type, scope, scopeId, description);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.<AppConfig>builder()
                        .success(true)
                        .message("Configuration saved successfully")
                        .data(config)
                        .build());
    }

    /**
     * Delete configuration
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete configuration")
    public ResponseEntity<ApiResponse<Void>> deleteConfig(@PathVariable Long id) {
        log.info("Admin deleting configuration: id={}", id);
        
        configService.deleteConfig(id);
        
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("Configuration deleted successfully")
                .build());
    }

    /**
     * Clear configuration cache
     */
    @PostMapping("/cache/clear")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Clear configuration cache")
    public ResponseEntity<ApiResponse<Void>> clearCache() {
        log.info("Admin clearing configuration cache");
        
        configService.clearCache();
        
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("Configuration cache cleared successfully")
                .build());
    }
}
