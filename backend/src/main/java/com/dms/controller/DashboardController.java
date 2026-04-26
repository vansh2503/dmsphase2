package com.dms.controller;

import com.dms.dto.response.AdminDashboardResponse;
import com.dms.dto.response.ApiResponse;
import com.dms.dto.response.DealerDashboardResponse;
import com.dms.dto.response.EmployeeDashboardResponse;
import com.dms.security.JwtTokenProvider;
import com.dms.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final JwtTokenProvider tokenProvider;

    /**
     * Get Admin Dashboard Stats
     */
    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> getAdminStats() {
        AdminDashboardResponse response = dashboardService.getAdminDashboardStats();
        return ResponseEntity.ok(ApiResponse.success("Admin dashboard stats retrieved successfully", response));
    }

    /**
     * Get Dealer Dashboard Stats
     */
    @GetMapping("/dealer")
    @PreAuthorize("hasRole('DEALER')")
    public ResponseEntity<ApiResponse<DealerDashboardResponse>> getDealerStats(
            @RequestHeader("Authorization") String authHeader) {
        String token = authHeader.substring(7);
        Long dealerId = tokenProvider.getDealerIdFromToken(token);
        DealerDashboardResponse response = dashboardService.getDealerDashboardStats(dealerId);
        return ResponseEntity.ok(ApiResponse.success("Dealer dashboard stats retrieved successfully", response));
    }

    /**
     * Get Employee Dashboard Stats
     */
    @GetMapping("/employee")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<ApiResponse<EmployeeDashboardResponse>> getEmployeeStats(
            @RequestHeader("Authorization") String authHeader) {
        String token = authHeader.substring(7);
        Long userId = tokenProvider.getUserIdFromToken(token);
        Long dealerId = tokenProvider.getDealerIdFromToken(token);
        
        EmployeeDashboardResponse response = dashboardService.getEmployeeDashboardStatsByUserId(userId, dealerId);
        return ResponseEntity.ok(ApiResponse.success("Employee dashboard stats retrieved successfully", response));
    }
}
