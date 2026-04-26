package com.dms.dto.response;

import com.dms.entity.enums.TestDriveStatus;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * Response DTO for TestDrive entity
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class TestDriveResponse {

    private Long id;
    private Long dealerId;
    private String dealerName;
    private Long customerId;
    private String customerName;
    private Long carId;
    private String carName;
    private Long employeeId;
    private String employeeName;
    private LocalDate scheduledDate;
    private LocalTime scheduledTime;
    private TestDriveStatus status;
    private String feedback;
    private Integer rating;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
