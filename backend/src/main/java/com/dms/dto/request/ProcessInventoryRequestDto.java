package com.dms.dto.request;

import com.dms.entity.InventoryRequest.RequestStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ProcessInventoryRequestDto {
    @NotNull(message = "Status is required")
    private RequestStatus status;

    @Min(value = 1, message = "Approved quantity must be at least 1")
    private Integer approvedQuantity;

    private String adminNotes;
}
