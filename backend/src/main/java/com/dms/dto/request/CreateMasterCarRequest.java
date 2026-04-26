package com.dms.dto.request;

import com.dms.entity.enums.FuelType;
import com.dms.entity.enums.TransmissionType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CreateMasterCarRequest {
    @NotBlank(message = "Brand is required")
    private String brand;

    @NotBlank(message = "Model is required")
    private String model;

    private String variant;

    @NotNull(message = "Year is required")
    @Min(value = 1900, message = "Invalid year")
    private Integer year;

    @NotNull(message = "Fuel type is required")
    private FuelType fuelType;

    @NotNull(message = "Transmission type is required")
    private TransmissionType transmission;

    @NotNull(message = "Price is required")
    @Min(value = 0, message = "Price must be positive")
    private BigDecimal price;

    @NotNull(message = "Initial total stock is required")
    @Min(value = 0, message = "Total stock cannot be negative")
    private Integer totalStock;

    @Min(value = 0, message = "Available stock cannot be negative")
    private Integer availableStock; // Optional - if not provided, defaults to totalStock on create
}
