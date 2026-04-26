package com.dms.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateInventoryRequestDto {
    @NotNull(message = "Master car ID is required")
    private Long masterCarId;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Must request at least 1 vehicle")
    private Integer quantity;

    private String notes;
}
