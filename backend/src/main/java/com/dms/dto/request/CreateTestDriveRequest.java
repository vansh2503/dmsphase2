package com.dms.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Request DTO for scheduling a test drive
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateTestDriveRequest {

    @NotNull(message = "Customer ID is required")
    private Long customerId;

    @NotNull(message = "Car ID is required")
    private Long carId;

    private Long employeeId; // Optional: assign to specific employee

    @NotNull(message = "Scheduled date is required")
    private LocalDate scheduledDate;

    @NotNull(message = "Scheduled time is required")
    private LocalTime scheduledTime;
}
