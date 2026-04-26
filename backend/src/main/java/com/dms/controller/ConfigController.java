package com.dms.controller;

import com.dms.dto.response.ApiResponse;
import com.dms.service.ConfigService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Configuration Controller
 * Public read-only access to configuration values
 */
@RestController
@RequestMapping("/api/v1/config")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Configuration", description = "Read configuration values")
@SecurityRequirement(name = "Bearer Authentication")
public class ConfigController {

    private final ConfigService configService;

    /**
     * Get configuration value by key
     */
    @GetMapping("/{key}")
    @Operation(summary = "Get configuration value", description = "Retrieve configuration value by key")
    public ResponseEntity<ApiResponse<String>> getConfig(@PathVariable String key) {
        log.debug("Fetching configuration: key={}", key);
        
        String value = configService.getString(key);
        
        if (value == null) {
            return ResponseEntity.ok(ApiResponse.<String>builder()
                    .success(false)
                    .message("Configuration not found")
                    .build());
        }
        
        return ResponseEntity.ok(ApiResponse.<String>builder()
                .success(true)
                .message("Configuration retrieved successfully")
                .data(value)
                .build());
    }
}
