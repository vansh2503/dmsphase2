package com.dms.dto.response;

import com.dms.entity.enums.CarStatus;
import com.dms.entity.enums.ConditionType;
import com.dms.entity.enums.FuelType;
import com.dms.entity.enums.TransmissionType;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Car response DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CarResponse {
    
    private Long id;
    private Long dealerId;
    private String vinNumber;
    private String make;
    private String model;
    private String variant;
    private String fullName; // e.g., "2024 Toyota Camry"
    private Integer year;
    private String color;
    private FuelType fuelType;
    private TransmissionType transmission;
    private BigDecimal mileage;
    private BigDecimal price;
    private ConditionType conditionType;
    private CarStatus status;
    private LocalDate purchaseDate;
    private String registrationNumber;
    private LocalDate insuranceExpiry;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
