package com.dms.controller;

import com.dms.dto.request.CreateTestDriveRequest;
import com.dms.dto.request.UpdateTestDriveRequest;
import com.dms.dto.response.ApiResponse;
import com.dms.dto.response.PageResponse;
import com.dms.dto.response.TestDriveResponse;
import com.dms.entity.enums.TestDriveStatus;
import com.dms.security.JwtTokenProvider;
import com.dms.service.TestDriveService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * TestDrive Controller - REST API for test drive management
 * Handles test drive scheduling and feedback
 */
@RestController
@RequestMapping("/api/v1/test-drives")
@RequiredArgsConstructor
@Slf4j
public class TestDriveController {

    private final TestDriveService testDriveService;
    private final JwtTokenProvider tokenProvider;

    /**
     * Create a new test drive
     * POST /api/test-drives
     * Only EMPLOYEE and ADMIN can create test drives
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'ADMIN')")
    public ResponseEntity<ApiResponse<TestDriveResponse>> createTestDrive(
            @Valid @RequestBody CreateTestDriveRequest request,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Create test drive request received");
        Long dealerId = getDealerIdFromToken(authHeader);
        
        TestDriveResponse response = testDriveService.createTestDrive(request, dealerId);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.<TestDriveResponse>builder()
                        .success(true)
                        .message("Test drive scheduled successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Get test drive by ID
     * GET /api/test-drives/{id}
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<TestDriveResponse>> getTestDriveById(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Get test drive by ID: {}", id);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        TestDriveResponse response = testDriveService.getTestDriveById(id, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<TestDriveResponse>builder()
                        .success(true)
                        .message("Test drive retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Get test drives with pagination and searching
     * GET /api/test-drives
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<TestDriveResponse>>> getTestDrivesPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "scheduledDate,desc") String[] sort,
            @RequestParam(required = false) String search,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Get test drives paginated: page={}, size={}, search={}", page, size, search);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        Sort.Direction direction = sort.length > 1 && sort[1].equalsIgnoreCase("asc") 
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        String property = sort[0];
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, property));
        PageResponse<TestDriveResponse> response = testDriveService.getTestDrivesPaginated(dealerId, search, pageable);
        
        return ResponseEntity.ok(
                ApiResponse.<PageResponse<TestDriveResponse>>builder()
                        .success(true)
                        .message("Test drives retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Get all test drives (unpaginated list)
     * GET /api/test-drives/all
     */
    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<TestDriveResponse>>> getAllTestDrives(
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Get all test drives unpaginated request received");
        Long dealerId = getDealerIdFromToken(authHeader);
        
        List<TestDriveResponse> response = testDriveService.getAllTestDrives(dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<List<TestDriveResponse>>builder()
                        .success(true)
                        .message("Test drives retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Get test drives by status
     * GET /api/test-drives/status/{status}
     */
    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<TestDriveResponse>>> getTestDrivesByStatus(
            @PathVariable TestDriveStatus status,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Get test drives by status: {}", status);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        List<TestDriveResponse> response = testDriveService.getTestDrivesByStatus(dealerId, status);
        
        return ResponseEntity.ok(
                ApiResponse.<List<TestDriveResponse>>builder()
                        .success(true)
                        .message("Test drives retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Update test drive
     * PUT /api/test-drives/{id}
     * Only EMPLOYEE and ADMIN can update test drives
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'ADMIN')")
    public ResponseEntity<ApiResponse<TestDriveResponse>> updateTestDrive(
            @PathVariable Long id,
            @Valid @RequestBody UpdateTestDriveRequest request,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Update test drive request: {}", id);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        TestDriveResponse response = testDriveService.updateTestDrive(id, request, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<TestDriveResponse>builder()
                        .success(true)
                        .message("Test drive updated successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Delete test drive
     * DELETE /api/test-drives/{id}
     * Only ADMIN can delete test drives
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteTestDrive(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Delete test drive request: {}", id);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        testDriveService.deleteTestDrive(id, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .message("Test drive deleted successfully")
                        .build()
        );
    }

    /**
     * Extract dealer ID from JWT token
     */
    private Long getDealerIdFromToken(String authHeader) {
        String token = authHeader.substring(7); // Remove "Bearer " prefix
        return tokenProvider.getDealerIdFromToken(token);
    }
}
