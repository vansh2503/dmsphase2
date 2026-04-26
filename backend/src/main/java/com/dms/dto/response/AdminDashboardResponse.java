package com.dms.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * Admin Dashboard Statistics Response
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class AdminDashboardResponse {
    private long totalDealers;
    private long activeDealers;
    private long totalEmployees;
    private long totalCustomers;
    private long totalCars;
    private long activeLeads;
    private long pendingBookings;
    private BigDecimal totalRevenue;
    private List<DealerResponse> recentDealers;
}
