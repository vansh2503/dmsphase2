package com.dms.service;

import com.dms.dto.response.*;
import com.dms.entity.Dealer;
import com.dms.entity.Lead;
import com.dms.repository.*;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

import com.dms.entity.Employee;
import com.dms.exception.ResourceNotFoundException;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final DealerRepository dealerRepository;
    private final EmployeeRepository employeeRepository;
    private final DealerInventoryRepository dealerInventoryRepository;
    private final CustomerRepository customerRepository;
    private final LeadRepository leadRepository;
    private final TestDriveRepository testDriveRepository;
    private final BookingRepository bookingRepository;
    private final ModelMapper modelMapper;

    @Transactional(readOnly = true)
    public AdminDashboardResponse getAdminDashboardStats() {
        long totalDealers = dealerRepository.count();
        long activeDealers = dealerRepository.countActiveDealers();
        long totalEmployees = employeeRepository.count();
        long totalCustomers = customerRepository.count();
        long totalCars = dealerInventoryRepository.count();
        long activeLeads = leadRepository.countActiveLeads();
        long pendingBookings = bookingRepository.countPendingBookings();
        
        BigDecimal totalRevenue = bookingRepository.calculateTotalRevenueSystemWide();
        if (totalRevenue == null) {
            totalRevenue = BigDecimal.ZERO;
        }

        // Get recent 5 dealers
        List<DealerResponse> recentDealers = dealerRepository.findAllActive().stream()
                .sorted(Comparator.comparing(Dealer::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5)
                .map(dealer -> modelMapper.map(dealer, DealerResponse.class))
                .collect(Collectors.toList());

        return AdminDashboardResponse.builder()
                .totalDealers(totalDealers)
                .activeDealers(activeDealers)
                .totalEmployees(totalEmployees)
                .totalCustomers(totalCustomers)
                .totalCars(totalCars)
                .activeLeads(activeLeads)
                .pendingBookings(pendingBookings)
                .totalRevenue(totalRevenue)
                .recentDealers(recentDealers)
                .build();
    }

    @Transactional(readOnly = true)
    public DealerDashboardResponse getDealerDashboardStats(Long dealerId) {
        long totalEmployees = employeeRepository.countByDealerId(dealerId);
        long totalInventory = dealerInventoryRepository.countAvailableByDealerId(dealerId);
        long activeLeads = leadRepository.countActiveLeadsByDealerId(dealerId);
        long totalBookings = bookingRepository.countByDealerId(dealerId);

        return DealerDashboardResponse.builder()
                .totalEmployees(totalEmployees)
                .totalInventory(totalInventory)
                .activeLeads(activeLeads)
                .totalBookings(totalBookings)
                .build();
    }

    @Transactional(readOnly = true)
    public EmployeeDashboardResponse getEmployeeDashboardStatsByUserId(Long userId, Long dealerId) {
        Employee employee = employeeRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found for user ID: " + userId));
        Long employeeId = employee.getId();

        long myCustomers = customerRepository.countByEmployeeIdAndDealerId(employeeId, dealerId);
        long activeLeads = leadRepository.countActiveLeadsByEmployeeIdAndDealerId(employeeId, dealerId);
        
        LocalDate today = LocalDate.now();
        long upcomingTestDrives = testDriveRepository.countUpcomingByEmployeeIdAndDealerId(employeeId, dealerId, today);
        long myBookings = bookingRepository.countByEmployeeIdAndDealerId(employeeId, dealerId);

        // Get recent 5 leads
        List<LeadResponse> recentLeads = leadRepository.findByEmployeeIdAndDealerId(employeeId, dealerId).stream()
                .sorted(Comparator.comparing(Lead::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5)
                .map(lead -> modelMapper.map(lead, LeadResponse.class))
                .collect(Collectors.toList());

        // Get upcoming 5 test drives
        List<TestDriveResponse> upcomingTestDriveList = testDriveRepository
                .findUpcomingByEmployeeIdAndDealerId(employeeId, dealerId, today).stream()
                .limit(5)
                .map(td -> modelMapper.map(td, TestDriveResponse.class))
                .collect(Collectors.toList());

        return EmployeeDashboardResponse.builder()
                .myCustomers(myCustomers)
                .activeLeads(activeLeads)
                .upcomingTestDrives(upcomingTestDrives)
                .myBookings(myBookings)
                .recentLeads(recentLeads)
                .upcomingTestDriveList(upcomingTestDriveList)
                .build();
    }
}
