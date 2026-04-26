package com.dms.dto.response;

import com.dms.entity.enums.LeadSource;
import com.dms.entity.enums.LeadStatus;
import com.dms.entity.enums.Priority;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Response DTO for Lead entity
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class LeadResponse {

    private Long id;
    private Long dealerId;
    private String dealerName;
    private Long customerId;
    private String customerName;
    private Long carId;
    private String carName;
    private Long employeeId;
    private String employeeName;
    private LeadSource leadSource;
    private LeadStatus status;
    private Priority priority;
    private LocalDate expectedCloseDate;
    private String notes;
    private String lostReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
