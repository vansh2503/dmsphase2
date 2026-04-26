package com.dms.service;

import com.dms.dto.request.CreateCustomerRequest;
import com.dms.dto.request.UpdateCustomerRequest;
import com.dms.dto.response.CustomerResponse;
import com.dms.entity.Customer;
import com.dms.entity.Dealer;
import com.dms.entity.Employee;
import com.dms.exception.ForbiddenException;
import com.dms.exception.ResourceNotFoundException;
import com.dms.repository.CustomerRepository;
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
 * Customer Service
 * Handles customer-related business logic
 * EMPLOYEE can create/manage customers
 * Multi-tenant: All operations filtered by dealer_id
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class CustomerService {
    
    private final CustomerRepository customerRepository;
    private final DealerService dealerService;
    private final EmployeeService employeeService;
    private final ModelMapper modelMapper;
    
    /**
     * Create a new customer (EMPLOYEE)
     */
    public CustomerResponse createCustomer(CreateCustomerRequest request, Long dealerId, Long employeeId, Long contextUserId, String contextRole) {
        log.info("Creating customer for dealer: {}", dealerId);
        
        // Verify dealer exists
        Dealer dealer = dealerService.getDealerById(dealerId);
        
        // Verify employee if provided
        Employee employee = null;
        if ("EMPLOYEE".equals(contextRole) && contextUserId != null) {
            // Automatically assign to evaluating logged in employee
            employee = employeeService.getEmployeeByUserId(contextUserId);
        } else if (request.getEmployeeId() != null) {
            employee = employeeService.getEmployeeById(request.getEmployeeId(), dealerId);
        } else if (employeeId != null) {
            employee = employeeService.getEmployeeById(employeeId, dealerId);
        }
        
        
        // Generate unique customer code for this dealer
        String customerCode = generateUniqueCustomerCode(dealerId);
        
        // Create customer
        Customer customer = new Customer();
        customer.setDealer(dealer);
        customer.setEmployee(employee);
        customer.setCustomerCode(customerCode);
        customer.setFirstName(request.getFirstName());
        customer.setLastName(request.getLastName());
        customer.setEmail(request.getEmail());
        customer.setPhone(request.getPhone());
        customer.setAlternatePhone(request.getAlternatePhone());
        customer.setAddress(request.getAddress());
        customer.setCity(request.getCity());
        customer.setState(request.getState());
        customer.setPincode(request.getPincode());
        customer.setDateOfBirth(request.getDateOfBirth());
        customer.setOccupation(request.getOccupation());
        customer.setAnnualIncome(request.getAnnualIncome());
        customer.setIsActive(true);
        customer.setIsDeleted(false);
        
        Customer savedCustomer = customerRepository.save(customer);
        log.info("Customer created successfully with code: {}", customerCode);
        
        return mapToResponse(savedCustomer);
    }
    
    /**
     * Get customer by ID (with dealer verification) - internal use
     */
    @Transactional(readOnly = true)
    public Customer getCustomerById(Long id, Long dealerId) {
        Customer customer = customerRepository.findById(id)
                .filter(c -> !c.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "id", id));
        
        // Multi-tenant check
        if (dealerId != null && !customer.getDealer().getId().equals(dealerId)) {
            throw new ForbiddenException("You don't have permission to access this customer");
        }
        
        return customer;
    }
    
    /**
     * Get customer by ID (returns DTO for API)
     */
    @Transactional(readOnly = true)
    public CustomerResponse getCustomerResponseById(Long id, Long dealerId) {
        Customer customer = getCustomerById(id, dealerId);
        return mapToResponse(customer);
    }
    
    /**
     * Get all customers for a dealer
     */
    @Transactional(readOnly = true)
    public List<CustomerResponse> getCustomersByDealer(Long dealerId) {
        return customerRepository.findByDealerId(dealerId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Get customers with pagination and search filtering
     */
    @Transactional(readOnly = true)
    public Page<CustomerResponse> getCustomersByDealerPaginated(Long dealerId, Long contextUserId, String contextRole, String search, Pageable pageable) {
        Long employeeId = null;
        if ("EMPLOYEE".equals(contextRole) && contextUserId != null) {
            employeeId = employeeService.getEmployeeByUserId(contextUserId).getId();
        }
        return customerRepository.searchCustomersPaginated(dealerId, employeeId, search, pageable)
                .map(this::mapToResponse);
    }
    
    /**
     * Get customers assigned to an employee
     */
    @Transactional(readOnly = true)
    public List<CustomerResponse> getCustomersByEmployee(Long employeeId, Long dealerId) {
        return customerRepository.findByEmployeeIdAndDealerId(employeeId, dealerId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Get unassigned customers
     */
    @Transactional(readOnly = true)
    public List<CustomerResponse> getUnassignedCustomers(Long dealerId) {
        return customerRepository.findUnassignedByDealerId(dealerId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Search customers by name
     */
    @Transactional(readOnly = true)
    public List<CustomerResponse> searchCustomersByName(String name, Long dealerId) {
        return customerRepository.searchByNameAndDealerId(name, dealerId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Get customer by phone
     */
    @Transactional(readOnly = true)
    public CustomerResponse getCustomerByPhone(String phone, Long dealerId) {
        Customer customer = customerRepository.findByPhoneAndDealerId(phone, dealerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "phone", phone));
        
        return mapToResponse(customer);
    }
    
    /**
     * Update customer
     */
    public CustomerResponse updateCustomer(Long id, UpdateCustomerRequest request, Long dealerId) {
        log.info("Updating customer: {}", id);
        
        Customer customer = getCustomerById(id, dealerId);
        
        // Update fields if provided
        if (request.getFirstName() != null) {
            customer.setFirstName(request.getFirstName());
        }
        if (request.getLastName() != null) {
            customer.setLastName(request.getLastName());
        }
        if (request.getEmail() != null) {
            customer.setEmail(request.getEmail());
        }
        if (request.getPhone() != null) {
            customer.setPhone(request.getPhone());
        }
        if (request.getAlternatePhone() != null) {
            customer.setAlternatePhone(request.getAlternatePhone());
        }
        if (request.getAddress() != null) {
            customer.setAddress(request.getAddress());
        }
        if (request.getCity() != null) {
            customer.setCity(request.getCity());
        }
        if (request.getState() != null) {
            customer.setState(request.getState());
        }
        if (request.getPincode() != null) {
            customer.setPincode(request.getPincode());
        }
        if (request.getDateOfBirth() != null) {
            customer.setDateOfBirth(request.getDateOfBirth());
        }
        if (request.getOccupation() != null) {
            customer.setOccupation(request.getOccupation());
        }
        if (request.getAnnualIncome() != null) {
            customer.setAnnualIncome(request.getAnnualIncome());
        }
        if (request.getEmployeeId() != null) {
            Employee employee = employeeService.getEmployeeById(request.getEmployeeId(), dealerId);
            customer.setEmployee(employee);
        }
        if (request.getIsActive() != null) {
            customer.setIsActive(request.getIsActive());
        }
        
        Customer updatedCustomer = customerRepository.save(customer);
        log.info("Customer updated successfully");
        
        return mapToResponse(updatedCustomer);
    }
    
    /**
     * Soft delete customer
     */
    public void deleteCustomer(Long id, Long dealerId) {
        log.info("Soft deleting customer: {}", id);
        
        Customer customer = getCustomerById(id, dealerId);
        customer.setIsDeleted(true);
        customer.setIsActive(false);
        
        customerRepository.save(customer);
        log.info("Customer soft deleted successfully");
    }
    
    /**
     * Count customers for a dealer
     */
    @Transactional(readOnly = true)
    public long countCustomers(Long dealerId) {
        return customerRepository.countByDealerId(dealerId);
    }
    
    /**
     * Toggle customer status (activate/deactivate)
     */
    public CustomerResponse toggleCustomerStatus(Long id, Boolean isActive, Long dealerId) {
        log.info("Toggling customer status: id={}, isActive={}", id, isActive);
        
        Customer customer = getCustomerById(id, dealerId);
        customer.setIsActive(isActive);
        
        Customer updatedCustomer = customerRepository.save(customer);
        log.info("Customer status toggled successfully");
        
        return mapToResponse(updatedCustomer);
    }
    
    /**
     * Generate unique customer code for dealer
     */
    private String generateUniqueCustomerCode(Long dealerId) {
        String code;
        do {
            code = CodeGenerator.generateCustomerCode();
        } while (customerRepository.existsByCustomerCodeAndDealerId(code, dealerId));
        return code;
    }
    
    /**
     * Map customer to response DTO
     */
    private CustomerResponse mapToResponse(Customer customer) {
        CustomerResponse response = modelMapper.map(customer, CustomerResponse.class);
        response.setDealerId(customer.getDealer().getId());
        response.setFullName(customer.getFullName());
        
        if (customer.getEmployee() != null) {
            response.setEmployeeId(customer.getEmployee().getId());
            response.setEmployeeName(customer.getEmployee().getFullName());
        }
        
        return response;
    }
}
