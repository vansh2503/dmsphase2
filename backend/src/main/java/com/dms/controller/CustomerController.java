package com.dms.controller;

import com.dms.dto.request.CreateCustomerRequest;
import com.dms.dto.request.UpdateCustomerRequest;
import com.dms.dto.response.ApiResponse;
import com.dms.dto.response.CustomerResponse;
import com.dms.dto.response.PageResponse;
import com.dms.security.JwtTokenProvider;
import com.dms.service.CustomerService;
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
 * Customer Controller
 * Manages customer operations (EMPLOYEE, DEALER, ADMIN)
 */
@RestController
@RequestMapping("/api/v1/customers")
@RequiredArgsConstructor
@Slf4j
public class CustomerController {

    private final CustomerService customerService;
    private final JwtTokenProvider tokenProvider;

    /**
     * Create new customer
     * POST /api/customers
     * Access: EMPLOYEE, DEALER, ADMIN
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<CustomerResponse>> createCustomer(
            @Valid @RequestBody CreateCustomerRequest request,
            @RequestParam(required = false) Long employeeId,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Create customer request received: {}", request.getEmail());
        
        Long dealerId = getDealerIdFromToken(authHeader);
        String token = authHeader.substring(7);
        Long contextUserId = tokenProvider.getUserIdFromToken(token);
        String contextRole = tokenProvider.getRoleFromToken(token);
        
        CustomerResponse customer = customerService.createCustomer(request, dealerId, employeeId, contextUserId, contextRole);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.<CustomerResponse>builder()
                        .success(true)
                        .message("Customer created successfully")
                        .data(customer)
                        .build()
        );
    }

    /**
     * Get customers with pagination and searching
     * GET /api/customers
     * Access: EMPLOYEE, DEALER, ADMIN
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<CustomerResponse>>> getCustomersPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "firstName,asc") String[] sort,
            @RequestParam(required = false) String search,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Get customers paginated request received: page={}, size={}, search={}", page, size, search);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        String token = authHeader.substring(7);
        Long contextUserId = tokenProvider.getUserIdFromToken(token);
        String contextRole = tokenProvider.getRoleFromToken(token);
        
        Sort.Direction direction = sort.length > 1 && sort[1].equalsIgnoreCase("desc") 
                ? Sort.Direction.DESC : Sort.Direction.ASC;
        String property = sort[0];
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, property));
        Page<CustomerResponse> customerPage = customerService.getCustomersByDealerPaginated(dealerId, contextUserId, contextRole, search, pageable);
        
        PageResponse<CustomerResponse> pageResponse = PageResponse.<CustomerResponse>builder()
                .content(customerPage.getContent())
                .pageNumber(customerPage.getNumber())
                .pageSize(customerPage.getSize())
                .totalElements(customerPage.getTotalElements())
                .totalPages(customerPage.getTotalPages())
                .last(customerPage.isLast())
                .build();
        
        return ResponseEntity.ok(
                ApiResponse.<PageResponse<CustomerResponse>>builder()
                        .success(true)
                        .message("Customers retrieved successfully")
                        .data(pageResponse)
                        .build()
        );
    }

    /**
     * Get all customers for dealer (unpaginated list)
     * GET /api/customers/all
     * Access: EMPLOYEE, DEALER, ADMIN
     */
    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<CustomerResponse>>> getAllCustomers(
            @RequestHeader("Authorization") String authHeader) {
        log.info("Get all customers unpaginated request received");
        
        Long dealerId = getDealerIdFromToken(authHeader);
        List<CustomerResponse> customers = customerService.getCustomersByDealer(dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<List<CustomerResponse>>builder()
                        .success(true)
                        .message("Customers retrieved successfully")
                        .data(customers)
                        .build()
        );
    }

    /**
     * Get customer by ID
     * GET /api/customers/{id}
     * Access: EMPLOYEE, DEALER, ADMIN
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<CustomerResponse>> getCustomerById(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Get customer by id request received: {}", id);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        CustomerResponse customer = customerService.getCustomerResponseById(id, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<CustomerResponse>builder()
                        .success(true)
                        .message("Customer retrieved successfully")
                        .data(customer)
                        .build()
        );
    }

    /**
     * Get customers by employee
     * GET /api/customers/employee/{employeeId}
     * Access: EMPLOYEE, DEALER, ADMIN
     */
    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<CustomerResponse>>> getCustomersByEmployee(
            @PathVariable Long employeeId,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Get customers by employee request received: {}", employeeId);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        List<CustomerResponse> customers = customerService.getCustomersByEmployee(employeeId, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<List<CustomerResponse>>builder()
                        .success(true)
                        .message("Customers retrieved successfully")
                        .data(customers)
                        .build()
        );
    }

    /**
     * Get unassigned customers
     * GET /api/customers/unassigned
     * Access: DEALER, ADMIN
     */
    @GetMapping("/unassigned")
    @PreAuthorize("hasAnyRole('DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<CustomerResponse>>> getUnassignedCustomers(
            @RequestHeader("Authorization") String authHeader) {
        log.info("Get unassigned customers request received");
        
        Long dealerId = getDealerIdFromToken(authHeader);
        List<CustomerResponse> customers = customerService.getUnassignedCustomers(dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<List<CustomerResponse>>builder()
                        .success(true)
                        .message("Unassigned customers retrieved successfully")
                        .data(customers)
                        .build()
        );
    }

    /**
     * Search customers by name
     * GET /api/customers/search?name={name}
     * Access: EMPLOYEE, DEALER, ADMIN
     */
    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<CustomerResponse>>> searchCustomers(
            @RequestParam String name,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Search customers request received: {}", name);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        List<CustomerResponse> customers = customerService.searchCustomersByName(name, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<List<CustomerResponse>>builder()
                        .success(true)
                        .message("Customers retrieved successfully")
                        .data(customers)
                        .build()
        );
    }

    /**
     * Get customer by phone
     * GET /api/customers/phone/{phone}
     * Access: EMPLOYEE, DEALER, ADMIN
     */
    @GetMapping("/phone/{phone}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<CustomerResponse>> getCustomerByPhone(
            @PathVariable String phone,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Get customer by phone request received: {}", phone);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        CustomerResponse customer = customerService.getCustomerByPhone(phone, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<CustomerResponse>builder()
                        .success(true)
                        .message("Customer retrieved successfully")
                        .data(customer)
                        .build()
        );
    }

    /**
     * Update customer
     * PUT /api/customers/{id}
     * Access: EMPLOYEE, DEALER, ADMIN
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<CustomerResponse>> updateCustomer(
            @PathVariable Long id,
            @Valid @RequestBody UpdateCustomerRequest request,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Update customer request received: {}", id);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        CustomerResponse customer = customerService.updateCustomer(id, request, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<CustomerResponse>builder()
                        .success(true)
                        .message("Customer updated successfully")
                        .data(customer)
                        .build()
        );
    }

    /**
     * Delete customer (soft delete)
     * DELETE /api/customers/{id}
     * Access: DEALER, ADMIN
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteCustomer(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Delete customer request received: {}", id);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        customerService.deleteCustomer(id, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .message("Customer deleted successfully")
                        .build()
        );
    }

    /**
     * Toggle customer status (activate/deactivate)
     * PATCH /api/customers/{id}/status?isActive=true
     * Access: EMPLOYEE, DEALER, ADMIN
     */
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<CustomerResponse>> toggleCustomerStatus(
            @PathVariable Long id,
            @RequestParam Boolean isActive,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Toggle customer status request received: id={}, isActive={}", id, isActive);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        CustomerResponse customer = customerService.toggleCustomerStatus(id, isActive, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<CustomerResponse>builder()
                        .success(true)
                        .message("Customer status updated successfully")
                        .data(customer)
                        .build()
        );
    }

    /**
     * Get customer count
     * GET /api/customers/stats/count
     * Access: EMPLOYEE, DEALER, ADMIN
     */
    @GetMapping("/stats/count")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Long>> getCustomerCount(
            @RequestHeader("Authorization") String authHeader) {
        log.info("Get customer count request received");
        
        Long dealerId = getDealerIdFromToken(authHeader);
        Long count = customerService.countCustomers(dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<Long>builder()
                        .success(true)
                        .message("Customer count retrieved successfully")
                        .data(count)
                        .build()
        );
    }

    /**
     * Extract dealer ID from JWT token
     */
    private Long getDealerIdFromToken(String authHeader) {
        String token = authHeader.substring(7);
        return tokenProvider.getDealerIdFromToken(token);
    }
}
