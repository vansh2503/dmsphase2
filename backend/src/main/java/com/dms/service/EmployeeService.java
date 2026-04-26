package com.dms.service;

import com.dms.dto.request.CreateEmployeeRequest;
import com.dms.dto.request.UpdateEmployeeRequest;
import com.dms.dto.response.EmployeeResponse;
import com.dms.entity.Dealer;
import com.dms.entity.Employee;
import com.dms.entity.User;
import com.dms.entity.enums.Role;
import com.dms.exception.BadRequestException;
import com.dms.exception.ForbiddenException;
import com.dms.exception.ResourceNotFoundException;
import com.dms.repository.EmployeeRepository;
import com.dms.util.CodeGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Employee Service
 * Handles employee-related business logic
 * DEALER can create/manage employees
 * Multi-tenant: All operations filtered by dealer_id
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class EmployeeService {
    
    private final EmployeeRepository employeeRepository;
    private final DealerService dealerService;
    private final UserService userService;
    private final ModelMapper modelMapper;
    
    /**
     * Create a new employee (DEALER only)
     */
    public EmployeeResponse createEmployee(CreateEmployeeRequest request, Long dealerId) {
        log.info("Creating employee for dealer: {}", dealerId);
        
        // Verify dealer exists
        Dealer dealer = dealerService.getDealerById(dealerId);
        
        // Create user account for employee
        User user = userService.createUser(request.getEmail(), request.getPassword(), Role.EMPLOYEE);
        
        // Generate unique employee code for this dealer
        String employeeCode = generateUniqueEmployeeCode(dealerId);
        
        // Create employee
        Employee employee = new Employee();
        employee.setUser(user);
        employee.setDealer(dealer);
        employee.setEmployeeCode(employeeCode);
        employee.setFirstName(request.getFirstName());
        employee.setLastName(request.getLastName());
        employee.setPhone(request.getPhone());
        employee.setDesignation(request.getDesignation());
        employee.setDateOfJoining(request.getDateOfJoining());
        employee.setSalary(request.getSalary());
        employee.setIsActive(true);
        employee.setIsDeleted(false);
        
        Employee savedEmployee = employeeRepository.save(employee);
        log.info("Employee created successfully with code: {}", employeeCode);
        
        return mapToResponse(savedEmployee);
    }
    
    /**
     * Get employee by ID (with dealer verification) - internal use
     */
    @Transactional(readOnly = true)
    public Employee getEmployeeById(Long id, Long dealerId) {
        Employee employee = employeeRepository.findById(id)
                .filter(emp -> !emp.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", id));
        
        // Multi-tenant check
        if (dealerId != null && !employee.getDealer().getId().equals(dealerId)) {
            throw new ForbiddenException("You don't have permission to access this employee");
        }
        
        return employee;
    }
    
    /**
     * Get employee by ID (returns DTO for API)
     */
    @Transactional(readOnly = true)
    public EmployeeResponse getEmployeeResponseById(Long id, Long dealerId) {
        Employee employee = getEmployeeById(id, dealerId);
        return mapToResponse(employee);
    }
    
    /**
     * Get employee by user ID
     */
    @Transactional(readOnly = true)
    public Employee getEmployeeByUserId(Long userId) {
        return employeeRepository.findByUserId(userId)
                .filter(emp -> !emp.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "userId", userId));
    }
    
    /**
     * Get all employees for a dealer
     */
    @Transactional(readOnly = true)
    public List<EmployeeResponse> getEmployeesByDealer(Long dealerId) {
        return employeeRepository.findByDealerId(dealerId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Get employees with pagination and searching
     */
    @Transactional(readOnly = true)
    public Page<EmployeeResponse> getEmployeesByDealerPaginated(Long dealerId, Boolean active, String search, Pageable pageable) {
        return employeeRepository.searchEmployeesPaginated(dealerId, active, search, pageable)
                .map(this::mapToResponse);
    }
    
    /**
     * Get active employees for a dealer
     */
    @Transactional(readOnly = true)
    public List<EmployeeResponse> getActiveEmployees(Long dealerId) {
        return employeeRepository.findActiveByDealerId(dealerId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Search employees by name
     */
    @Transactional(readOnly = true)
    public List<EmployeeResponse> searchEmployeesByName(String name, Long dealerId) {
        return employeeRepository.searchByNameAndDealerId(name, dealerId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Update employee
     */
    public EmployeeResponse updateEmployee(Long id, UpdateEmployeeRequest request, Long dealerId) {
        log.info("Updating employee: {}", id);
        
        Employee employee = getEmployeeById(id, dealerId);
        
        // Update fields if provided
        if (request.getFirstName() != null) {
            employee.setFirstName(request.getFirstName());
        }
        if (request.getLastName() != null) {
            employee.setLastName(request.getLastName());
        }
        if (request.getPhone() != null) {
            employee.setPhone(request.getPhone());
        }
        if (request.getDesignation() != null) {
            employee.setDesignation(request.getDesignation());
        }
        if (request.getDateOfJoining() != null) {
            employee.setDateOfJoining(request.getDateOfJoining());
        }
        if (request.getSalary() != null) {
            employee.setSalary(request.getSalary());
        }
        if (request.getIsActive() != null) {
            employee.setIsActive(request.getIsActive());
            // Also update user status
            userService.updateUserStatus(employee.getUser().getId(), request.getIsActive());
        }
        
        Employee updatedEmployee = employeeRepository.save(employee);
        log.info("Employee updated successfully");
        
        return mapToResponse(updatedEmployee);
    }
    
    /**
     * Soft delete employee
     */
    public void deleteEmployee(Long id, Long dealerId) {
        log.info("Soft deleting employee: {}", id);
        
        Employee employee = getEmployeeById(id, dealerId);
        employee.setIsDeleted(true);
        employee.setIsActive(false);
        
        // Also soft delete user
        userService.deleteUser(employee.getUser().getId());
        
        employeeRepository.save(employee);
        log.info("Employee soft deleted successfully");
    }
    
    /**
     * Count employees for a dealer
     */
    @Transactional(readOnly = true)
    public long countEmployees(Long dealerId) {
        return employeeRepository.countByDealerId(dealerId);
    }
    
    /**
     * Count all employees across all dealers (ADMIN)
     */
    @Transactional(readOnly = true)
    public long countAllEmployees() {
        return employeeRepository.count();
    }
    
    /**
     * Advanced search employees (ADMIN)
     * Required: name, dealerId
     * Optional: email
     */
    @Transactional(readOnly = true)
    public List<EmployeeResponse> advancedSearchEmployees(String name, Long dealerId, String email) {
        // Trim and normalize inputs
        String trimmedName = name != null ? name.trim() : "";
        String trimmedEmail = email != null ? email.trim() : null;
        
        log.info("Advanced search employees: name='{}', dealerId={}, email='{}'", trimmedName, dealerId, trimmedEmail);
        
        // Validate inputs
        if (trimmedName.isEmpty()) {
            log.warn("Empty name provided for search");
            return List.of();
        }
        
        if (dealerId == null) {
            log.warn("Null dealerId provided for search");
            return List.of();
        }
        
        List<Employee> employees = employeeRepository.advancedSearch(trimmedName, dealerId, trimmedEmail);
        log.info("Found {} employees matching search criteria", employees.size());
        
        return employees.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Reassign employee to another dealer (ADMIN only)
     */
    public EmployeeResponse reassignEmployee(Long employeeId, Long newDealerId) {
        log.info("Reassigning employee {} to dealer {}", employeeId, newDealerId);
        
        // Get employee (no dealer check for admin)
        Employee employee = getEmployeeById(employeeId, null);
        
        // Verify new dealer exists
        Dealer newDealer = dealerService.getDealerById(newDealerId);
        
        // Check if already assigned to this dealer
        if (employee.getDealer().getId().equals(newDealerId)) {
            throw new BadRequestException("Employee is already assigned to this dealer");
        }
        
        // Reassign
        employee.setDealer(newDealer);
        Employee updatedEmployee = employeeRepository.save(employee);
        
        log.info("Employee reassigned successfully");
        return mapToResponse(updatedEmployee);
    }
    
    /**
     * Update employee status (ADMIN only)
     */
    public EmployeeResponse updateEmployeeStatus(Long employeeId, Boolean isActive) {
        log.info("Updating employee {} status to {}", employeeId, isActive);
        
        // Get employee (no dealer check for admin)
        Employee employee = getEmployeeById(employeeId, null);
        
        // Update status
        employee.setIsActive(isActive);
        
        // Also update user status
        userService.updateUserStatus(employee.getUser().getId(), isActive);
        
        Employee updatedEmployee = employeeRepository.save(employee);
        
        log.info("Employee status updated successfully");
        return mapToResponse(updatedEmployee);
    }
    
    /**
     * Toggle employee status (DEALER)
     * Dealer can only toggle status of their own employees
     */
    public EmployeeResponse toggleEmployeeStatus(Long employeeId, Boolean isActive, Long dealerId) {
        log.info("Dealer {} toggling employee {} status to {}", dealerId, employeeId, isActive);
        
        // Get employee with dealer verification
        Employee employee = getEmployeeById(employeeId, dealerId);
        
        // Update status
        employee.setIsActive(isActive);
        
        // Also update user status
        userService.updateUserStatus(employee.getUser().getId(), isActive);
        
        Employee updatedEmployee = employeeRepository.save(employee);
        
        log.info("Employee status toggled successfully");
        return mapToResponse(updatedEmployee);
    }
    
    /**
     * Generate unique employee code for dealer
     */
    private String generateUniqueEmployeeCode(Long dealerId) {
        String code;
        do {
            code = CodeGenerator.generateEmployeeCode();
        } while (employeeRepository.existsByEmployeeCodeAndDealerId(code, dealerId));
        return code;
    }
    
    /**
     * Update employee roles
     */
    public EmployeeResponse updateEmployeeRoles(Long employeeId, java.util.Set<Role> roles, Long dealerId) {
        log.info("Updating employee {} roles to {}", employeeId, roles);
        
        // Get employee with dealer verification
        Employee employee = getEmployeeById(employeeId, dealerId);
        User user = employee.getUser();
        
        // Validate roles - at least one role required
        if (roles == null || roles.isEmpty()) {
            throw new BadRequestException("At least one role is required");
        }
        
        // Clear existing roles and add new ones
        user.getRoles().clear();
        roles.forEach(user::addRole);
        
        // Set primary role to first role in set (or keep existing if it's in the new set)
        if (!roles.contains(user.getRole())) {
            user.setRole(roles.iterator().next());
        }
        
        userService.updateUser(user);
        
        log.info("Employee roles updated successfully");
        return mapToResponse(employee);
    }
    
    /**
     * Add a role to employee
     */
    public EmployeeResponse addEmployeeRole(Long employeeId, Role role, Long dealerId) {
        log.info("Adding role {} to employee {}", role, employeeId);
        
        // Get employee with dealer verification
        Employee employee = getEmployeeById(employeeId, dealerId);
        User user = employee.getUser();
        
        // Add role
        user.addRole(role);
        userService.updateUser(user);
        
        log.info("Role added to employee successfully");
        return mapToResponse(employee);
    }
    
    /**
     * Remove a role from employee
     */
    public EmployeeResponse removeEmployeeRole(Long employeeId, Role role, Long dealerId) {
        log.info("Removing role {} from employee {}", role, employeeId);
        
        // Get employee with dealer verification
        Employee employee = getEmployeeById(employeeId, dealerId);
        User user = employee.getUser();
        
        // Validate - cannot remove last role
        if (user.getRoles().size() <= 1) {
            throw new BadRequestException("Cannot remove the last role. Employee must have at least one role.");
        }
        
        // Remove role
        user.removeRole(role);
        
        // If removed role was primary, set new primary role
        if (user.getRole() == role) {
            user.setRole(user.getRoles().iterator().next());
        }
        
        userService.updateUser(user);
        
        log.info("Role removed from employee successfully");
        return mapToResponse(employee);
    }
    
    /**
     * Map employee to response DTO
     */
    private EmployeeResponse mapToResponse(Employee employee) {
        EmployeeResponse response = modelMapper.map(employee, EmployeeResponse.class);
        response.setDealerId(employee.getDealer().getId());
        response.setDealerName(employee.getDealer().getBusinessName());
        response.setEmail(employee.getUser().getEmail());
        response.setFullName(employee.getFullName());
        
        // Add role information
        User user = employee.getUser();
        response.setRole(user.getRole().name());
        if (user.getRoles() != null && !user.getRoles().isEmpty()) {
            response.setRoles(user.getRoles().stream()
                    .map(Role::name)
                    .collect(java.util.stream.Collectors.toSet()));
        }
        
        return response;
    }
}
