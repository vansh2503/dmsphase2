package com.dms.controller;

import com.dms.dto.request.CreateEmployeeRequest;
import com.dms.dto.request.UpdateEmployeeRequest;
import com.dms.dto.response.ApiResponse;
import com.dms.dto.response.EmployeeResponse;
import com.dms.dto.response.PageResponse;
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
 * Admin Employee Controller
 * Manages employee operations for ADMIN role
 * ADMIN can view/manage employees across all dealers
 */
@RestController
@RequestMapping("/api/v1/admin/employees")
@RequiredArgsConstructor
@Slf4j
@PreAuthorize("hasRole('ADMIN')")
public class AdminEmployeeController {

    private final EmployeeService employeeService;

    /**
     * Get all employees with pagination, filtering, and search
     * GET /api/v1/admin/employees
     * Access: ADMIN only
     */
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<EmployeeResponse>>> getAllEmployees(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "firstName,asc") String[] sort,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean active,
            @RequestParam(required = false) Long dealerId) {
        log.info("Admin: Get all employees - page={}, size={}, dealerId={}, search={}", page, size, dealerId, search);
        
        Sort.Direction direction = sort.length > 1 && sort[1].equalsIgnoreCase("desc") 
                ? Sort.Direction.DESC : Sort.Direction.ASC;
        String property = sort[0];
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, property));
        Page<EmployeeResponse> employeePage = employeeService.getEmployeesByDealerPaginated(dealerId, active, search, pageable);
        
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
     * Advanced search employees
     * GET /api/v1/admin/employees/search
     * Required: name, dealerId
     * Optional: email
     * Access: ADMIN only
     */
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<EmployeeResponse>>> searchEmployees(
            @RequestParam String name,
            @RequestParam Long dealerId,
            @RequestParam(required = false) String email) {
        log.info("Admin: Advanced search employees - name='{}', dealerId={}, email='{}'", name, dealerId, email);
        
        List<EmployeeResponse> employees = employeeService.advancedSearchEmployees(name, dealerId, email);
        
        log.info("Admin: Search returned {} employees", employees.size());
        
        return ResponseEntity.ok(
                ApiResponse.<List<EmployeeResponse>>builder()
                        .success(true)
                        .message("Employees retrieved successfully")
                        .data(employees)
                        .build()
        );
    }

    /**
     * Create new employee for a dealer
     * POST /api/v1/admin/employees
     * Access: ADMIN only
     */
    @PostMapping
    public ResponseEntity<ApiResponse<EmployeeResponse>> createEmployee(
            @Valid @RequestBody CreateEmployeeRequest request) {
        log.info("Admin: Create employee for dealer: {}", request.getDealerId());
        
        EmployeeResponse employee = employeeService.createEmployee(request, request.getDealerId());
        
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.<EmployeeResponse>builder()
                        .success(true)
                        .message("Employee created successfully")
                        .data(employee)
                        .build()
        );
    }

    /**
     * Get employee by ID
     * GET /api/v1/admin/employees/{id}
     * Access: ADMIN only
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<EmployeeResponse>> getEmployeeById(@PathVariable Long id) {
        log.info("Admin: Get employee by id: {}", id);
        
        // Admin can access any employee (pass null for dealerId)
        EmployeeResponse employee = employeeService.getEmployeeResponseById(id, null);
        
        return ResponseEntity.ok(
                ApiResponse.<EmployeeResponse>builder()
                        .success(true)
                        .message("Employee retrieved successfully")
                        .data(employee)
                        .build()
        );
    }

    /**
     * Update employee
     * PUT /api/v1/admin/employees/{id}
     * Access: ADMIN only
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<EmployeeResponse>> updateEmployee(
            @PathVariable Long id,
            @Valid @RequestBody UpdateEmployeeRequest request) {
        log.info("Admin: Update employee: {}", id);
        
        // Admin can update any employee (pass null for dealerId)
        EmployeeResponse employee = employeeService.updateEmployee(id, request, null);
        
        return ResponseEntity.ok(
                ApiResponse.<EmployeeResponse>builder()
                        .success(true)
                        .message("Employee updated successfully")
                        .data(employee)
                        .build()
        );
    }

    /**
     * Reassign employee to another dealer
     * PATCH /api/v1/admin/employees/{id}/reassign
     * Access: ADMIN only
     */
    @PatchMapping("/{id}/reassign")
    public ResponseEntity<ApiResponse<EmployeeResponse>> reassignEmployee(
            @PathVariable Long id,
            @RequestParam Long newDealerId) {
        log.info("Admin: Reassign employee {} to dealer {}", id, newDealerId);
        
        EmployeeResponse employee = employeeService.reassignEmployee(id, newDealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<EmployeeResponse>builder()
                        .success(true)
                        .message("Employee reassigned successfully")
                        .data(employee)
                        .build()
        );
    }

    /**
     * Toggle employee status (active/inactive)
     * PATCH /api/v1/admin/employees/{id}/status
     * Access: ADMIN only
     */
    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<EmployeeResponse>> toggleEmployeeStatus(
            @PathVariable Long id,
            @RequestParam Boolean isActive) {
        log.info("Admin: Toggle employee {} status to {}", id, isActive);
        
        EmployeeResponse employee = employeeService.updateEmployeeStatus(id, isActive);
        
        return ResponseEntity.ok(
                ApiResponse.<EmployeeResponse>builder()
                        .success(true)
                        .message("Employee status updated successfully")
                        .data(employee)
                        .build()
        );
    }

    /**
     * Delete employee (soft delete)
     * DELETE /api/v1/admin/employees/{id}
     * Access: ADMIN only
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteEmployee(@PathVariable Long id) {
        log.info("Admin: Delete employee: {}", id);
        
        // Admin can delete any employee (pass null for dealerId)
        employeeService.deleteEmployee(id, null);
        
        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .message("Employee deleted successfully")
                        .build()
        );
    }

    /**
     * Get employee count (optionally filtered by dealer)
     * GET /api/v1/admin/employees/stats/count
     * Access: ADMIN only
     */
    @GetMapping("/stats/count")
    public ResponseEntity<ApiResponse<Long>> getEmployeeCount(
            @RequestParam(required = false) Long dealerId) {
        log.info("Admin: Get employee count for dealerId: {}", dealerId);
        
        Long count = dealerId != null 
                ? employeeService.countEmployees(dealerId)
                : employeeService.countAllEmployees();
        
        return ResponseEntity.ok(
                ApiResponse.<Long>builder()
                        .success(true)
                        .message("Employee count retrieved successfully")
                        .data(count)
                        .build()
        );
    }
}
