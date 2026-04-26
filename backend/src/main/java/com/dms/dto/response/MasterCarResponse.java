package com.dms.dto.response;

import com.dms.entity.enums.FuelType;
import com.dms.entity.enums.TransmissionType;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class MasterCarResponse {
    private Long id;
    private String make;
    private String model;
    private String variant;
    private Integer year;
    private FuelType fuelType;
    private TransmissionType transmission;
    private BigDecimal price;
    private BigDecimal basePrice; // Alias for price
    private Integer totalStock;
    private Integer globalStock; // Alias for totalStock
    private Integer availableStock;
    private String fullName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
