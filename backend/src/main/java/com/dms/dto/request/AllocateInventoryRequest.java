package com.dms.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class AllocateInventoryRequest {
    @NotNull(message = "Dealer ID is required")
    private Long dealerId;

    @NotNull(message = "Master Car ID is required")
    private Long masterCarId;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity;

    @NotNull(message = "Price is required")
    @Min(value = 0, message = "Price must be positive")
    private BigDecimal price;

    private String notes;
}
