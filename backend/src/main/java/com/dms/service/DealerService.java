package com.dms.service;

import com.dms.dto.request.RegisterDealerRequest;
import com.dms.dto.request.UpdateDealerRequest;
import com.dms.dto.response.DealerResponse;
import com.dms.entity.Dealer;
import com.dms.entity.User;
import com.dms.entity.enums.Role;
import com.dms.exception.ConflictException;
import com.dms.exception.ResourceNotFoundException;
import com.dms.exception.BadRequestException;
import com.dms.repository.DealerRepository;
import com.dms.repository.EmployeeRepository;
import com.dms.util.CodeGenerator;
import lombok.RequiredArgsConstructor;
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
 * Dealer Service
 * Handles dealer-related business logic
 * Only ADMIN can create dealers
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class DealerService {
    
    private final DealerRepository dealerRepository;
    private final UserService userService;
    private final ModelMapper modelMapper;
    private final EmployeeRepository employeeRepository;
    
    /**
     * Register a new dealer (ADMIN only)
     */
    public DealerResponse registerDealer(RegisterDealerRequest request) {
        log.info("Registering new dealer with email: {}", request.getEmail());
        
        // Create user account for dealer
        User user = userService.createUser(request.getEmail(), request.getPassword(), Role.DEALER);
        
        // Generate unique dealer code
        String dealerCode = generateUniqueDealerCode();
        
        // Create dealer
        Dealer dealer = new Dealer();
        dealer.setUser(user);
        dealer.setDealerCode(dealerCode);
        dealer.setBusinessName(request.getBusinessName());
        dealer.setContactPerson(request.getContactPerson());
        dealer.setPhone(request.getPhone());
        dealer.setAddress(request.getAddress());
        dealer.setCity(request.getCity());
        dealer.setState(request.getState());
        dealer.setCountry(request.getCountry() != null ? request.getCountry() : "India");
        dealer.setPincode(request.getPincode());
        dealer.setGstNumber(request.getGstNumber());
        dealer.setIsActive(true);
        dealer.setIsDeleted(false);
        
        Dealer savedDealer = dealerRepository.save(dealer);
        log.info("Dealer registered successfully with code: {}", dealerCode);
        
        return mapToResponse(savedDealer);
    }
    
    /**
     * Get dealer by ID (internal use - returns entity)
     */
    @Transactional(readOnly = true)
    public Dealer getDealerById(Long id) {
        return dealerRepository.findById(id)
                .filter(dealer -> !dealer.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Dealer", "id", id));
    }
    
    /**
     * Get dealer by ID (returns DTO for API)
     */
    @Transactional(readOnly = true)
    public DealerResponse getDealerResponseById(Long id) {
        Dealer dealer = getDealerById(id);
        return mapToResponse(dealer);
    }
    
    /**
     * Get dealer by user ID
     */
    @Transactional(readOnly = true)
    public Dealer getDealerByUserId(Long userId) {
        return dealerRepository.findByUserId(userId)
                .filter(dealer -> !dealer.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Dealer", "userId", userId));
    }
    
    /**
     * Get dealer by dealer code
     */
    @Transactional(readOnly = true)
    public DealerResponse getDealerByCode(String dealerCode) {
        Dealer dealer = dealerRepository.findByDealerCode(dealerCode)
                .filter(d -> !d.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Dealer", "dealerCode", dealerCode));
        
        return mapToResponse(dealer);
    }
    
    /**
     * Get all active dealers
     */
    @Transactional(readOnly = true)
    public List<DealerResponse> getAllActiveDealers() {
        return dealerRepository.findAllActive().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Get dealers by city
     */
    @Transactional(readOnly = true)
    public List<DealerResponse> getDealersByCity(String city) {
        return dealerRepository.findActiveDealersByCity(city).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Search dealers by business name
     */
    @Transactional(readOnly = true)
    public List<DealerResponse> searchDealersByName(String name) {
        return dealerRepository.findByBusinessNameContaining(name).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Get dealers with pagination and search
     */
    @Transactional(readOnly = true)
    public Page<DealerResponse> getDealersPaginated(Boolean isActive, String search, Pageable pageable) {
        return dealerRepository.searchDealersPaginated(isActive, search, pageable)
                .map(this::mapToResponse);
    }
    
    /**
     * Update existing dealer properties
     */
    public DealerResponse updateDealer(Long id, UpdateDealerRequest request) {
        log.info("Updating dealer with id: {}", id);
        
        Dealer dealer = getDealerById(id);
        dealer.setBusinessName(request.getBusinessName());
        dealer.setContactPerson(request.getContactPerson());
        dealer.setPhone(request.getPhone());
        dealer.setAddress(request.getAddress());
        dealer.setCity(request.getCity());
        dealer.setState(request.getState());
        dealer.setCountry(request.getCountry() != null ? request.getCountry() : dealer.getCountry());
        dealer.setPincode(request.getPincode());
        dealer.setGstNumber(request.getGstNumber());
        
        Dealer updatedDealer = dealerRepository.save(dealer);
        log.info("Dealer updated successfully");
        
        return mapToResponse(updatedDealer);
    }
    
    /**
     * Update dealer status
     */
    public DealerResponse updateDealerStatus(Long id, boolean isActive) {
        log.info("Updating dealer status for id: {} to {}", id, isActive);
        
        Dealer dealer = getDealerById(id);
        dealer.setIsActive(isActive);
        
        // Also update user status
        userService.updateUserStatus(dealer.getUser().getId(), isActive);
        
        Dealer updatedDealer = dealerRepository.save(dealer);
        log.info("Dealer status updated successfully");
        
        return mapToResponse(updatedDealer);
    }
    
    /**
     * Soft delete dealer
     */
    public void deleteDealer(Long id) {
        log.info("Soft deleting dealer with id: {}", id);
        
        // Check if dealer has employees
        long employeeCount = employeeRepository.countByDealerId(id);
        if (employeeCount > 0) {
            throw new BadRequestException("Cannot delete dealer with " + employeeCount + " employee(s). Please reassign employees first.");
        }
        
        Dealer dealer = getDealerById(id);
        dealer.setIsDeleted(true);
        dealer.setIsActive(false);
        
        // Also soft delete user
        userService.deleteUser(dealer.getUser().getId());
        
        dealerRepository.save(dealer);
        log.info("Dealer soft deleted successfully");
    }
    
    /**
     * Count active dealers
     */
    @Transactional(readOnly = true)
    public long countActiveDealers() {
        return dealerRepository.countActiveDealers();
    }
    
    /**
     * Count inactive dealers
     */
    @Transactional(readOnly = true)
    public long countInactiveDealers() {
        return dealerRepository.countInactiveDealers();
    }
    
    /**
     * Count total dealers
     */
    @Transactional(readOnly = true)
    public long countTotalDealers() {
        return dealerRepository.countTotalDealers();
    }
    
    /**
     * Get dealer counts (total, active, inactive)
     */
    @Transactional(readOnly = true)
    public java.util.Map<String, Long> getDealerCounts() {
        java.util.Map<String, Long> counts = new java.util.HashMap<>();
        counts.put("total", countTotalDealers());
        counts.put("active", countActiveDealers());
        counts.put("inactive", countInactiveDealers());
        return counts;
    }
    
    /**
     * Generate unique dealer code
     */
    private String generateUniqueDealerCode() {
        String code;
        do {
            code = CodeGenerator.generateDealerCode();
        } while (dealerRepository.existsByDealerCode(code));
        return code;
    }
    
    /**
     * Map dealer to response DTO
     */
    private DealerResponse mapToResponse(Dealer dealer) {
        DealerResponse response = modelMapper.map(dealer, DealerResponse.class);
        response.setEmail(dealer.getUser().getEmail());
        return response;
    }
}
