package com.dms.dto.request;

import com.dms.entity.enums.CarStatus;
import com.dms.entity.enums.ConditionType;
import com.dms.entity.enums.FuelType;
import com.dms.entity.enums.TransmissionType;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Create car request DTO
 * Used by DEALER to add cars to inventory
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateCarRequest {
    
    @NotBlank(message = "VIN number is required")
    @Size(min = 17, max = 17, message = "VIN number must be exactly 17 characters")
    private String vinNumber;
    
    @NotBlank(message = "Make is required")
    @Size(max = 100, message = "Make must not exceed 100 characters")
    private String make;
    
    @NotBlank(message = "Model is required")
    @Size(max = 100, message = "Model must not exceed 100 characters")
    private String model;
    
    @Size(max = 100, message = "Variant must not exceed 100 characters")
    private String variant;
    
    @NotNull(message = "Year is required")
    @Min(value = 1900, message = "Year must be after 1900")
    @Max(value = 2100, message = "Year must be before 2100")
    private Integer year;
    
    @Size(max = 50, message = "Color must not exceed 50 characters")
    private String color;
    
    @NotNull(message = "Fuel type is required")
    private FuelType fuelType;
    
    @NotNull(message = "Transmission is required")
    private TransmissionType transmission;
    
    @DecimalMin(value = "0.0", message = "Mileage must be positive")
    private BigDecimal mileage;
    
    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Price must be greater than 0")
    private BigDecimal price;
    
    @NotNull(message = "Condition type is required")
    private ConditionType conditionType;
    
    private CarStatus status;
    
    private LocalDate purchaseDate;
    
    @Size(max = 50, message = "Registration number must not exceed 50 characters")
    private String registrationNumber;
    
    @Future(message = "Insurance expiry must be in the future")
    private LocalDate insuranceExpiry;
    
    private String description;
}
