package com.dms.service;

import com.dms.dto.request.CreateTestDriveRequest;
import com.dms.dto.request.UpdateTestDriveRequest;
import com.dms.dto.response.PageResponse;
import com.dms.dto.response.TestDriveResponse;
import com.dms.entity.*;
import com.dms.entity.enums.TestDriveStatus;
import com.dms.exception.ForbiddenException;
import com.dms.exception.ResourceNotFoundException;
import com.dms.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class TestDriveService {

    private final TestDriveRepository testDriveRepository;
    private final DealerRepository dealerRepository;
    private final CustomerRepository customerRepository;
    private final DealerInventoryRepository dealerInventoryRepository;
    private final EmployeeRepository employeeRepository;
    private final ModelMapper modelMapper;

    public TestDriveResponse createTestDrive(CreateTestDriveRequest request, Long dealerId) {
        Dealer dealer = dealerRepository.findById(dealerId)
                .orElseThrow(() -> new ResourceNotFoundException("Dealer not found"));

        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        DealerInventory car = dealerInventoryRepository.findById(request.getCarId())
                .orElseThrow(() -> new ResourceNotFoundException("Car not found"));

        Employee employee = null;
        if (request.getEmployeeId() != null) {
            employee = employeeRepository.findById(request.getEmployeeId()).orElse(null);
        }

        TestDrive testDrive = TestDrive.builder()
                .dealer(dealer)
                .customer(customer)
                .car(car)
                .employee(employee)
                .scheduledDate(request.getScheduledDate())
                .scheduledTime(request.getScheduledTime())
                .status(TestDriveStatus.SCHEDULED)
                .isDeleted(false)
                .build();

        TestDrive saved = testDriveRepository.save(testDrive);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public TestDriveResponse getTestDriveById(Long id, Long dealerId) {
        TestDrive testDrive = testDriveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Test drive not found"));
        return mapToResponse(testDrive);
    }

    @Transactional(readOnly = true)
    public List<TestDriveResponse> getAllTestDrives(Long dealerId) {
        return testDriveRepository.findByDealerIdAndIsDeletedFalse(dealerId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PageResponse<TestDriveResponse> getTestDrivesPaginated(Long dealerId, String search, Pageable pageable) {
        Page<TestDrive> page = testDriveRepository.searchTestDrivesPaginated(dealerId, search, pageable);
        List<TestDriveResponse> content = page.getContent().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        return PageResponse.<TestDriveResponse>builder()
                .content(content)
                .pageNumber(page.getNumber())
                .pageSize(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .build();
    }

    @Transactional(readOnly = true)
    public List<TestDriveResponse> getTestDrivesByStatus(Long dealerId, TestDriveStatus status) {
        return testDriveRepository.findByDealerIdAndStatusAndIsDeletedFalse(dealerId, status).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public TestDriveResponse updateTestDrive(Long id, UpdateTestDriveRequest request, Long dealerId) {
        TestDrive testDrive = testDriveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Test drive not found"));

        if (request.getScheduledDate() != null) testDrive.setScheduledDate(request.getScheduledDate());
        if (request.getScheduledTime() != null) testDrive.setScheduledTime(request.getScheduledTime());
        if (request.getStatus() != null) testDrive.setStatus(request.getStatus());
        if (request.getFeedback() != null) testDrive.setFeedback(request.getFeedback());
        if (request.getRating() != null) testDrive.setRating(request.getRating());

        return mapToResponse(testDriveRepository.save(testDrive));
    }

    public void deleteTestDrive(Long id, Long dealerId) {
        TestDrive testDrive = testDriveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Test drive not found"));
        testDrive.setIsDeleted(true);
        testDriveRepository.save(testDrive);
    }

    private TestDriveResponse mapToResponse(TestDrive testDrive) {
        TestDriveResponse response = modelMapper.map(testDrive, TestDriveResponse.class);
        response.setDealerId(testDrive.getDealer().getId());
        response.setDealerName(testDrive.getDealer().getBusinessName());
        response.setCustomerId(testDrive.getCustomer().getId());
        response.setCustomerName(testDrive.getCustomer().getFirstName() + " " + testDrive.getCustomer().getLastName());
        response.setCarId(testDrive.getCar().getId());
        response.setCarName(testDrive.getCar().getMasterCar().getFullName());
        
        if (testDrive.getEmployee() != null) {
            response.setEmployeeId(testDrive.getEmployee().getId());
            response.setEmployeeName(testDrive.getEmployee().getFirstName() + " " + testDrive.getEmployee().getLastName());
        }
        
        return response;
    }
}
