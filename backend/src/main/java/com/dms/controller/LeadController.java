package com.dms.controller;

import com.dms.dto.request.CreateLeadRequest;
import com.dms.dto.request.UpdateLeadRequest;
import com.dms.dto.response.ApiResponse;
import com.dms.dto.response.LeadResponse;
import com.dms.dto.response.PageResponse;
import com.dms.entity.enums.LeadStatus;
import com.dms.security.JwtTokenProvider;
import com.dms.service.LeadService;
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
 * Lead Controller - REST API for lead management
 * Handles sales pipeline tracking
 */
@RestController
@RequestMapping("/api/v1/leads")
@RequiredArgsConstructor
@Slf4j
public class LeadController {

    private final LeadService leadService;
    private final JwtTokenProvider tokenProvider;

    /**
     * Create a new lead
     * POST /api/leads
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<LeadResponse>> createLead(
            @Valid @RequestBody CreateLeadRequest request,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Create lead request received");
        Long dealerId = getDealerIdFromToken(authHeader);
        
        LeadResponse response = leadService.createLead(request, dealerId);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.<LeadResponse>builder()
                        .success(true)
                        .message("Lead created successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Get lead by ID
     * GET /api/leads/{id}
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<LeadResponse>> getLeadById(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Get lead by ID: {}", id);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        LeadResponse response = leadService.getLeadById(id, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<LeadResponse>builder()
                        .success(true)
                        .message("Lead retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Get leads with pagination and search
     * GET /api/leads
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<LeadResponse>>> getLeadsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt,desc") String[] sort,
            @RequestParam(required = false) String search,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Get leads paginated: page={}, size={}, search={}", page, size, search);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        Sort.Direction direction = sort.length > 1 && sort[1].equalsIgnoreCase("asc") 
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        String property = sort[0];
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, property));
        PageResponse<LeadResponse> response = leadService.getLeadsPaginated(dealerId, search, pageable);
        
        return ResponseEntity.ok(
                ApiResponse.<PageResponse<LeadResponse>>builder()
                        .success(true)
                        .message("Leads retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Get all leads (unpaginated list)
     * GET /api/leads/all
     */
    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<LeadResponse>>> getAllLeads(
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Get all leads unpaginated request received");
        Long dealerId = getDealerIdFromToken(authHeader);
        
        List<LeadResponse> response = leadService.getAllLeads(dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<List<LeadResponse>>builder()
                        .success(true)
                        .message("Leads retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Get leads by status
     * GET /api/leads/status/{status}
     */
    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<LeadResponse>>> getLeadsByStatus(
            @PathVariable LeadStatus status,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Get leads by status: {}", status);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        List<LeadResponse> response = leadService.getLeadsByStatus(dealerId, status);
        
        return ResponseEntity.ok(
                ApiResponse.<List<LeadResponse>>builder()
                        .success(true)
                        .message("Leads retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Get leads by employee
     * GET /api/leads/employee/{employeeId}
     */
    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<LeadResponse>>> getLeadsByEmployee(
            @PathVariable Long employeeId,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Get leads by employee: {}", employeeId);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        List<LeadResponse> response = leadService.getLeadsByEmployee(dealerId, employeeId);
        
        return ResponseEntity.ok(
                ApiResponse.<List<LeadResponse>>builder()
                        .success(true)
                        .message("Leads retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Get leads by customer
     * GET /api/leads/customer/{customerId}
     */
    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<LeadResponse>>> getLeadsByCustomer(
            @PathVariable Long customerId,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Get leads by customer: {}", customerId);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        List<LeadResponse> response = leadService.getLeadsByCustomer(dealerId, customerId);
        
        return ResponseEntity.ok(
                ApiResponse.<List<LeadResponse>>builder()
                        .success(true)
                        .message("Leads retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Update lead
     * PUT /api/leads/{id}
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<LeadResponse>> updateLead(
            @PathVariable Long id,
            @Valid @RequestBody UpdateLeadRequest request,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Update lead request: {}", id);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        LeadResponse response = leadService.updateLead(id, request, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<LeadResponse>builder()
                        .success(true)
                        .message("Lead updated successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Delete lead
     * DELETE /api/leads/{id}
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteLead(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Delete lead request: {}", id);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        leadService.deleteLead(id, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .message("Lead deleted successfully")
                        .build()
        );
    }

    /**
     * Get lead count by status
     * GET /api/leads/stats/count/status/{status}
     */
    @GetMapping("/stats/count/status/{status}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Long>> countLeadsByStatus(
            @PathVariable LeadStatus status,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Count leads by status: {}", status);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        Long count = leadService.countLeadsByStatus(dealerId, status);
        
        return ResponseEntity.ok(
                ApiResponse.<Long>builder()
                        .success(true)
                        .message("Lead count retrieved successfully")
                        .data(count)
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
