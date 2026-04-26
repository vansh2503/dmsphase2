package com.dms.controller;

import com.dms.dto.request.RegisterDealerRequest;
import com.dms.dto.request.UpdateDealerRequest;
import com.dms.dto.response.ApiResponse;
import com.dms.dto.response.DealerResponse;
import com.dms.dto.response.PageResponse;
import com.dms.service.DealerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Dealer Controller
 * Manages dealer operations (ADMIN only)
 */
@RestController
@RequestMapping("/api/v1/dealers")
@RequiredArgsConstructor
@Slf4j
public class DealerController {

    private final DealerService dealerService;

    /**
     * Get all dealers with pagination and search
     * GET /api/dealers
     * Access: ADMIN only
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<DealerResponse>>> getAllDealers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "businessName,asc") String[] sort,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean active) {
        log.info("Get all dealers paginated request received");

        Sort.Direction direction = sort.length > 1 && sort[1].equalsIgnoreCase("desc") 
                ? Sort.Direction.DESC : Sort.Direction.ASC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sort[0]));
        
        Page<DealerResponse> dealerPage = dealerService.getDealersPaginated(active, search, pageable);
        
        PageResponse<DealerResponse> pageResponse = PageResponse.<DealerResponse>builder()
                .content(dealerPage.getContent())
                .pageNumber(dealerPage.getNumber())
                .pageSize(dealerPage.getSize())
                .totalElements(dealerPage.getTotalElements())
                .totalPages(dealerPage.getTotalPages())
                .last(dealerPage.isLast())
                .build();
        
        return ResponseEntity.ok(
                ApiResponse.<PageResponse<DealerResponse>>builder()
                        .success(true)
                        .message("Dealers retrieved successfully")
                        .data(pageResponse)
                        .build()
        );
    }
    
    /**
     * Get all active dealers (unpaginated list)
     * GET /api/dealers/all
     * Access: ADMIN only
     */
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<DealerResponse>>> getAllActiveDealers() {
        log.info("Get all active dealers (unpaginated) request received");
        
        List<DealerResponse> dealers = dealerService.getAllActiveDealers();
        
        return ResponseEntity.ok(
                ApiResponse.<List<DealerResponse>>builder()
                        .success(true)
                        .message("Dealers retrieved successfully")
                        .data(dealers)
                        .build()
        );
    }
    
    /**
     * Create a new dealer
     * POST /api/dealers
     * Access: ADMIN only
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DealerResponse>> createDealer(@Valid @RequestBody RegisterDealerRequest request) {
        log.info("Create new dealer request received: {}", request.getEmail());
        
        DealerResponse dealer = dealerService.registerDealer(request);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.<DealerResponse>builder()
                        .success(true)
                        .message("Dealer created successfully")
                        .data(dealer)
                        .build()
        );
    }

    /**
     * Get dealer by ID
     * GET /api/dealers/{id}
     * Access: ADMIN only
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DealerResponse>> getDealerById(@PathVariable Long id) {
        log.info("Get dealer by id request received: {}", id);
        
        DealerResponse dealer = dealerService.getDealerResponseById(id);
        
        return ResponseEntity.ok(
                ApiResponse.<DealerResponse>builder()
                        .success(true)
                        .message("Dealer retrieved successfully")
                        .data(dealer)
                        .build()
        );
    }

    /**
     * Get dealers by city
     * GET /api/dealers/city/{city}
     * Access: ADMIN only
     */
    @GetMapping("/city/{city}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<DealerResponse>>> getDealersByCity(@PathVariable String city) {
        log.info("Get dealers by city request received: {}", city);
        
        List<DealerResponse> dealers = dealerService.getDealersByCity(city);
        
        return ResponseEntity.ok(
                ApiResponse.<List<DealerResponse>>builder()
                        .success(true)
                        .message("Dealers retrieved successfully")
                        .data(dealers)
                        .build()
        );
    }

    /**
     * Search dealers by name
     * GET /api/dealers/search?name={name}
     * Access: ADMIN only
     */
    @GetMapping("/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<DealerResponse>>> searchDealers(@RequestParam String name) {
        log.info("Search dealers request received: {}", name);
        
        List<DealerResponse> dealers = dealerService.searchDealersByName(name);
        
        return ResponseEntity.ok(
                ApiResponse.<List<DealerResponse>>builder()
                        .success(true)
                        .message("Dealers retrieved successfully")
                        .data(dealers)
                        .build()
        );
    }

    /**
     * Update dealer
     * PUT /api/dealers/{id}
     * Access: ADMIN only
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DealerResponse>> updateDealer(
            @PathVariable Long id,
            @Valid @RequestBody UpdateDealerRequest request) {
        log.info("Update dealer request received: {}", id);
        
        DealerResponse dealer = dealerService.updateDealer(id, request);
        
        return ResponseEntity.ok(
                ApiResponse.<DealerResponse>builder()
                        .success(true)
                        .message("Dealer updated successfully")
                        .data(dealer)
                        .build()
        );
    }

    /**
     * Update dealer status
     * PATCH /api/dealers/{id}/status
     * Access: ADMIN only
     */
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DealerResponse>> updateDealerStatus(
            @PathVariable Long id,
            @RequestParam boolean isActive) {
        log.info("Update dealer status request received: id={}, isActive={}", id, isActive);
        
        DealerResponse dealer = dealerService.updateDealerStatus(id, isActive);
        
        return ResponseEntity.ok(
                ApiResponse.<DealerResponse>builder()
                        .success(true)
                        .message("Dealer status updated successfully")
                        .data(dealer)
                        .build()
        );
    }

    /**
     * Delete dealer (soft delete)
     * DELETE /api/dealers/{id}
     * Access: ADMIN only
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteDealer(@PathVariable Long id) {
        log.info("Delete dealer request received: {}", id);
        
        dealerService.deleteDealer(id);
        
        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .message("Dealer deleted successfully")
                        .build()
        );
    }

    /**
     * Get dealer statistics
     * GET /api/dealers/stats/count
     * Access: ADMIN only
     */
    @GetMapping("/stats/count")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Long>> getDealerCount() {
        log.info("Get dealer count request received");
        
        Long count = dealerService.countActiveDealers();
        
        return ResponseEntity.ok(
                ApiResponse.<Long>builder()
                        .success(true)
                        .message("Dealer count retrieved successfully")
                        .data(count)
                        .build()
        );
    }
    
    /**
     * Get dealer counts (total, active, inactive)
     * GET /api/dealers/stats/counts
     * Access: ADMIN only
     */
    @GetMapping("/stats/counts")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<java.util.Map<String, Long>>> getDealerCounts() {
        log.info("Get dealer counts request received");
        
        java.util.Map<String, Long> counts = dealerService.getDealerCounts();
        
        return ResponseEntity.ok(
                ApiResponse.<java.util.Map<String, Long>>builder()
                        .success(true)
                        .message("Dealer counts retrieved successfully")
                        .data(counts)
                        .build()
        );
    }
}
