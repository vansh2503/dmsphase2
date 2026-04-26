package com.dms.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Employee Dashboard Statistics Response
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class EmployeeDashboardResponse {
    private long myCustomers;
    private long activeLeads;
    private long upcomingTestDrives;
    private long myBookings;
    
    private List<LeadResponse> recentLeads;
    private List<TestDriveResponse> upcomingTestDriveList;
}
