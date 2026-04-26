package com.dms.dto.request;

import com.dms.entity.enums.LeadSource;
import com.dms.entity.enums.Priority;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/**
 * Request DTO for creating a lead
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateLeadRequest {

    @NotNull(message = "Customer ID is required")
    private Long customerId;

    @NotNull(message = "Car ID is required")
    private Long carId;

    private Long employeeId; // Optional: assign to specific employee

    @NotNull(message = "Lead source is required")
    private LeadSource leadSource;

    private Priority priority;

    private LocalDate expectedCloseDate;

    private String notes;
}
