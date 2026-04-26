package com.dms.dto.request;

import com.dms.entity.enums.LeadStatus;
import com.dms.entity.enums.Priority;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/**
 * Request DTO for updating a lead
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateLeadRequest {

    private LeadStatus status;

    private Priority priority;

    private LocalDate expectedCloseDate;

    private String notes;

    private String lostReason; // If status is LOST
}
