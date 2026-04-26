package com.dms.controller;

import com.dms.dto.request.CreateEmployeeRequest;
import com.dms.dto.request.UpdateEmployeeRequest;
import com.dms.dto.response.ApiResponse;
import com.dms.dto.response.EmployeeResponse;
import com.dms.dto.response.PageResponse;
import com.dms.security.JwtTokenProvider;
import com.dms.service.EmployeeService;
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
 * Employee Controller
 * Manages employee operations (DEALER only)
 */
@RestController
@RequestMapping("/api/v1/employees")
@RequiredArgsConstructor
@Slf4j
public class EmployeeController {

    private final EmployeeService employeeService;
    private final JwtTokenProvider tokenProvider;

    /**
     * Create new employee
     * POST /api/employees
     * Access: DEALER only
     */
    @PostMapping
    @PreAuthorize("hasRole('DEALER')")
    public ResponseEntity<ApiResponse<EmployeeResponse>> createEmployee(
            @Valid @RequestBody CreateEmployeeRequest request,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Create employee request received: {}", request.getEmail());
        
        Long dealerId = getDealerIdFromToken(authHeader);
        EmployeeResponse employee = employeeService.createEmployee(request, dealerId);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.<EmployeeResponse>builder()
                        .success(true)
                        .message("Employee created successfully")
                        .data(employee)
                        .build()
        );
    }

    /**
     * Get employees with pagination and searching
     * GET /api/employees
     * Access: DEALER only
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<EmployeeResponse>>> getEmployeesPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "firstName,asc") String[] sort,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean active,
            @RequestParam(required = false) Long dealerId,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Get employees paginated request received: page={}, size={}", page, size);
        
        Long contextDealerId = getDealerIdFromToken(authHeader);
        Long effectiveDealerId = contextDealerId != null ? contextDealerId : dealerId;
        
        // Parse sort parameter
        Sort.Direction direction = sort.length > 1 && sort[1].equalsIgnoreCase("desc") 
                ? Sort.Direction.DESC : Sort.Direction.ASC;
        String property = sort[0];
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, property));
        Page<EmployeeResponse> employeePage = employeeService.getEmployeesByDealerPaginated(effectiveDealerId, active, search, pageable);
        
        PageResponse<EmployeeResponse> pageResponse = PageResponse.<EmployeeResponse>builder()
                .content(employeePage.getContent())
                .pageNumber(employeePage.getNumber())
                .pageSize(employeePage.getSize())
                .totalElements(employeePage.getTotalElements())
                .totalPages(employeePage.getTotalPages())
                .last(employeePage.isLast())
                .build();
        
        return ResponseEntity.ok(
                ApiResponse.<PageResponse<EmployeeResponse>>builder()
                        .success(true)
                        .message("Employees retrieved successfully")
                        .data(pageResponse)
                        .build()
        );
    }

    /**
     * Get all employees for dealer (unpaginated list)
     * GET /api/employees/all
     * Access: DEALER only
     */
    @GetMapping("/all")
    @PreAuthorize("hasRole('DEALER')")
    public ResponseEntity<ApiResponse<List<EmployeeResponse>>> getAllEmployees(
            @RequestHeader("Authorization") String authHeader) {
        log.info("Get all employees request received");
        
        Long dealerId = getDealerIdFromToken(authHeader);
        List<EmployeeResponse> employees = employeeService.getEmployeesByDealer(dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<List<EmployeeResponse>>builder()
                        .success(true)
                        .message("Employees retrieved successfully")
                        .data(employees)
                        .build()
        );
    }

    /**
     * Get employee by ID
     * GET /api/employees/{id}
     * Access: DEALER only
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('DEALER')")
    public ResponseEntity<ApiResponse<EmployeeResponse>> getEmployeeById(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Get employee by id request received: {}", id);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        EmployeeResponse employee = employeeService.getEmployeeResponseById(id, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<EmployeeResponse>builder()
                        .success(true)
                        .message("Employee retrieved successfully")
                        .data(employee)
                        .build()
        );
    }

    /**
     * Get active employees only
     * GET /api/employees/active
     * Access: DEALER only
     */
    @GetMapping("/active")
    @PreAuthorize("hasRole('DEALER')")
    public ResponseEntity<ApiResponse<List<EmployeeResponse>>> getActiveEmployees(
            @RequestHeader("Authorization") String authHeader) {
        log.info("Get active employees request received");
        
        Long dealerId = getDealerIdFromToken(authHeader);
        List<EmployeeResponse> employees = employeeService.getActiveEmployees(dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<List<EmployeeResponse>>builder()
                        .success(true)
                        .message("Active employees retrieved successfully")
                        .data(employees)
                        .build()
        );
    }

    /**
     * Search employees by name
     * GET /api/employees/search?name={name}
     * Access: DEALER only
     */
    @GetMapping("/search")
    @PreAuthorize("hasRole('DEALER')")
    public ResponseEntity<ApiResponse<List<EmployeeResponse>>> searchEmployees(
            @RequestParam String name,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Search employees request received: {}", name);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        List<EmployeeResponse> employees = employeeService.searchEmployeesByName(name, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<List<EmployeeResponse>>builder()
                        .success(true)
                        .message("Employees retrieved successfully")
                        .data(employees)
                        .build()
        );
    }

    /**
     * Update employee
     * PUT /api/employees/{id}
     * Access: DEALER only
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('DEALER')")
    public ResponseEntity<ApiResponse<EmployeeResponse>> updateEmployee(
            @PathVariable Long id,
            @Valid @RequestBody UpdateEmployeeRequest request,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Update employee request received: {}", id);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        EmployeeResponse employee = employeeService.updateEmployee(id, request, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<EmployeeResponse>builder()
                        .success(true)
                        .message("Employee updated successfully")
                        .data(employee)
                        .build()
        );
    }

    /**
     * Delete employee (soft delete)
     * DELETE /api/employees/{id}
     * Access: DEALER only
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('DEALER')")
    public ResponseEntity<ApiResponse<Void>> deleteEmployee(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Delete employee request received: {}", id);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        employeeService.deleteEmployee(id, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .message("Employee deleted successfully")
                        .build()
        );
    }

    /**
     * Toggle employee status (activate/deactivate)
     * PATCH /api/employees/{id}/status?isActive=true
     * Access: DEALER only
     */
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('DEALER')")
    public ResponseEntity<ApiResponse<EmployeeResponse>> toggleEmployeeStatus(
            @PathVariable Long id,
            @RequestParam Boolean isActive,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Toggle employee status request received: id={}, isActive={}", id, isActive);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        EmployeeResponse employee = employeeService.toggleEmployeeStatus(id, isActive, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<EmployeeResponse>builder()
                        .success(true)
                        .message("Employee status updated successfully")
                        .data(employee)
                        .build()
        );
    }

    /**
     * Get employee count
     * GET /api/employees/stats/count
     * Access: DEALER only
     */
    @GetMapping("/stats/count")
    @PreAuthorize("hasRole('DEALER')")
    public ResponseEntity<ApiResponse<Long>> getEmployeeCount(
            @RequestHeader("Authorization") String authHeader) {
        log.info("Get employee count request received");
        
        Long dealerId = getDealerIdFromToken(authHeader);
        Long count = employeeService.countEmployees(dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<Long>builder()
                        .success(true)
                        .message("Employee count retrieved successfully")
                        .data(count)
                        .build()
        );
    }

    /**
     * Update employee roles
     * PUT /api/employees/{id}/roles
     * Access: DEALER and ADMIN only
     */
    @PutMapping("/{id}/roles")
    @PreAuthorize("hasAnyRole('DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<EmployeeResponse>> updateEmployeeRoles(
            @PathVariable Long id,
            @RequestBody java.util.Set<com.dms.entity.enums.Role> roles,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Update employee roles request received: id={}, roles={}", id, roles);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        EmployeeResponse employee = employeeService.updateEmployeeRoles(id, roles, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<EmployeeResponse>builder()
                        .success(true)
                        .message("Employee roles updated successfully")
                        .data(employee)
                        .build()
        );
    }

    /**
     * Add a role to employee
     * POST /api/employees/{id}/roles/{role}
     * Access: DEALER and ADMIN only
     */
    @PostMapping("/{id}/roles/{role}")
    @PreAuthorize("hasAnyRole('DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<EmployeeResponse>> addEmployeeRole(
            @PathVariable Long id,
            @PathVariable com.dms.entity.enums.Role role,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Add employee role request received: id={}, role={}", id, role);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        EmployeeResponse employee = employeeService.addEmployeeRole(id, role, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<EmployeeResponse>builder()
                        .success(true)
                        .message("Role added to employee successfully")
                        .data(employee)
                        .build()
        );
    }

    /**
     * Remove a role from employee
     * DELETE /api/employees/{id}/roles/{role}
     * Access: DEALER and ADMIN only
     */
    @DeleteMapping("/{id}/roles/{role}")
    @PreAuthorize("hasAnyRole('DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<EmployeeResponse>> removeEmployeeRole(
            @PathVariable Long id,
            @PathVariable com.dms.entity.enums.Role role,
            @RequestHeader("Authorization") String authHeader) {
        log.info("Remove employee role request received: id={}, role={}", id, role);
        
        Long dealerId = getDealerIdFromToken(authHeader);
        EmployeeResponse employee = employeeService.removeEmployeeRole(id, role, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<EmployeeResponse>builder()
                        .success(true)
                        .message("Role removed from employee successfully")
                        .data(employee)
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
