package com.dms.dto.request;

import com.dms.entity.enums.TestDriveStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Request DTO for updating a test drive
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateTestDriveRequest {

    private LocalDate scheduledDate;

    private LocalTime scheduledTime;

    private TestDriveStatus status;

    private String feedback;

    @Min(value = 1, message = "Rating must be between 1 and 5")
    @Max(value = 5, message = "Rating must be between 1 and 5")
    private Integer rating;
}
