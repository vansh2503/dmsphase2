package com.dms.service;

import com.dms.dto.request.CreateLeadRequest;
import com.dms.dto.request.UpdateLeadRequest;
import com.dms.dto.response.LeadResponse;
import com.dms.dto.response.PageResponse;
import com.dms.entity.*;
import com.dms.entity.enums.LeadStatus;
import com.dms.entity.enums.Priority;
import com.dms.entity.enums.PaymentStatus;
import com.dms.entity.enums.DeliveryStatus;
import com.dms.entity.enums.PaymentMode;
import com.dms.exception.BadRequestException;
import com.dms.exception.ForbiddenException;
import com.dms.exception.ResourceNotFoundException;
import com.dms.repository.*;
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
 * Service for managing leads (sales pipeline)
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class LeadService {

    private final LeadRepository leadRepository;
    private final DealerRepository dealerRepository;
    private final CustomerRepository customerRepository;
    private final DealerInventoryRepository dealerInventoryRepository;
    private final EmployeeRepository employeeRepository;
    private final BookingRepository bookingRepository;
    private final ModelMapper modelMapper;

    /**
     * Create a new lead
     */
    public LeadResponse createLead(CreateLeadRequest request, Long dealerId) {
        log.info("Creating lead for dealer: {}", dealerId);

        // Validate dealer
        Dealer dealer = dealerRepository.findById(dealerId)
                .orElseThrow(() -> new ResourceNotFoundException("Dealer not found"));

        // Validate customer belongs to dealer
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        
        if (!customer.getDealer().getId().equals(dealerId)) {
            throw new ForbiddenException("Customer does not belong to this dealer");
        }

        // Validate master car exists
        DealerInventory car = dealerInventoryRepository.findById(request.getCarId())
                .orElseThrow(() -> new ResourceNotFoundException("Car not found in inventory"));

        // Validate employee if provided
        Employee employee = null;
        if (request.getEmployeeId() != null) {
            employee = employeeRepository.findById(request.getEmployeeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
            
            if (!employee.getDealer().getId().equals(dealerId)) {
                throw new ForbiddenException("Employee does not belong to this dealer");
            }
        }

        // Create lead
        Lead lead = Lead.builder()
                .dealer(dealer)
                .customer(customer)
                .car(car)
                .employee(employee)
                .leadSource(request.getLeadSource())
                .status(LeadStatus.NEW)
                .priority(request.getPriority() != null ? request.getPriority() : Priority.MEDIUM)
                .expectedCloseDate(request.getExpectedCloseDate())
                .notes(request.getNotes())
                .isDeleted(false)
                .build();

        Lead savedLead = leadRepository.save(lead);
        log.info("Lead created successfully with ID: {}", savedLead.getId());

        return mapToResponse(savedLead);
    }

    /**
     * Get lead by ID
     */
    @Transactional(readOnly = true)
    public LeadResponse getLeadById(Long id, Long dealerId) {
        Lead lead = leadRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found"));

        // Verify dealer access
        if (dealerId != null && !lead.getDealer().getId().equals(dealerId)) {
            throw new ForbiddenException("Access denied to this lead");
        }

        return mapToResponse(lead);
    }

    /**
     * Get all leads for dealer
     */
    @Transactional(readOnly = true)
    public List<LeadResponse> getAllLeads(Long dealerId) {
        List<Lead> leads = leadRepository.findByDealerIdAndIsDeletedFalse(dealerId);
        return leads.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get leads with pagination and search
     */
    @Transactional(readOnly = true)
    public PageResponse<LeadResponse> getLeadsPaginated(Long dealerId, String search, Pageable pageable) {
        Page<Lead> leadPage = leadRepository.searchLeadsPaginated(dealerId, search, pageable);
        
        List<LeadResponse> content = leadPage.getContent().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        return PageResponse.<LeadResponse>builder()
                .content(content)
                .pageNumber(leadPage.getNumber())
                .pageSize(leadPage.getSize())
                .totalElements(leadPage.getTotalElements())
                .totalPages(leadPage.getTotalPages())
                .last(leadPage.isLast())
                .build();
    }

    /**
     * Get leads by status
     */
    @Transactional(readOnly = true)
    public List<LeadResponse> getLeadsByStatus(Long dealerId, LeadStatus status) {
        List<Lead> leads = leadRepository.findByDealerIdAndStatusAndIsDeletedFalse(dealerId, status);
        return leads.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get leads by employee
     */
    @Transactional(readOnly = true)
    public List<LeadResponse> getLeadsByEmployee(Long dealerId, Long employeeId) {
        List<Lead> leads = leadRepository.findByDealerIdAndEmployeeIdAndIsDeletedFalse(dealerId, employeeId);
        return leads.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get leads by customer
     */
    @Transactional(readOnly = true)
    public List<LeadResponse> getLeadsByCustomer(Long dealerId, Long customerId) {
        List<Lead> leads = leadRepository.findByDealerIdAndCustomerIdAndIsDeletedFalse(dealerId, customerId);
        return leads.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Update lead
     */
    public LeadResponse updateLead(Long id, UpdateLeadRequest request, Long dealerId) {
        Lead lead = leadRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found"));

        // Verify dealer access
        if (dealerId != null && !lead.getDealer().getId().equals(dealerId)) {
            throw new ForbiddenException("Access denied to this lead");
        }

        // Update fields
        if (request.getStatus() != null) {
            if (request.getStatus() == LeadStatus.WON && lead.getStatus() != LeadStatus.WON) {
                // Construct mapping backing automatically
                if (!bookingRepository.existsByLeadIdAndIsDeletedFalse(lead.getId())) {
                    Booking autoBooking = Booking.builder()
                            .dealer(lead.getDealer())
                            .customer(lead.getCustomer())
                            .car(lead.getCar())
                            .employee(lead.getEmployee())
                            .lead(lead)
                            .bookingNumber(CodeGenerator.generateBookingNumber())
                            .bookingDate(java.time.LocalDate.now())
                            .bookingAmount(java.math.BigDecimal.ZERO)
                            .totalAmount(lead.getCar().getMasterCar().getPrice())
                            .finalAmount(lead.getCar().getMasterCar().getPrice())
                            .paymentStatus(PaymentStatus.PENDING)
                            .deliveryStatus(DeliveryStatus.PENDING)
                            .paymentMode(PaymentMode.CASH) // Default placeholder
                            .isDeleted(false)
                            .build();
                    bookingRepository.save(autoBooking);
                    log.info("Auto-created booking {} from Lead WON", autoBooking.getBookingNumber());
                }
            }
            lead.setStatus(request.getStatus());
        }
        if (request.getPriority() != null) {
            lead.setPriority(request.getPriority());
        }
        if (request.getExpectedCloseDate() != null) {
            lead.setExpectedCloseDate(request.getExpectedCloseDate());
        }
        if (request.getNotes() != null) {
            lead.setNotes(request.getNotes());
        }
        if (request.getLostReason() != null && request.getStatus() == LeadStatus.LOST) {
            lead.setLostReason(request.getLostReason());
        }

        Lead updatedLead = leadRepository.save(lead);
        log.info("Lead updated successfully: {}", id);

        return mapToResponse(updatedLead);
    }

    /**
     * Delete lead (soft delete)
     */
    public void deleteLead(Long id, Long dealerId) {
        throw new BadRequestException("Leads cannot be deleted to preserve the sales pipeline history. Mark them as LOST instead.");
    }

    /**
     * Count leads by status
     */
    @Transactional(readOnly = true)
    public Long countLeadsByStatus(Long dealerId, LeadStatus status) {
        return leadRepository.countByDealerIdAndStatusAndIsDeletedFalse(dealerId, status);
    }

    /**
     * Map entity to response DTO
     */
    private LeadResponse mapToResponse(Lead lead) {
        LeadResponse response = modelMapper.map(lead, LeadResponse.class);
        response.setDealerId(lead.getDealer().getId());
        response.setDealerName(lead.getDealer().getBusinessName());
        response.setCustomerId(lead.getCustomer().getId());
        response.setCustomerName(lead.getCustomer().getFirstName() + " " + lead.getCustomer().getLastName());
        response.setCarId(lead.getCar().getId());
        response.setCarName(lead.getCar().getMasterCar().getFullName());
        
        if (lead.getEmployee() != null) {
            response.setEmployeeId(lead.getEmployee().getId());
            response.setEmployeeName(lead.getEmployee().getFirstName() + " " + lead.getEmployee().getLastName());
        }
        
        return response;
    }
}
