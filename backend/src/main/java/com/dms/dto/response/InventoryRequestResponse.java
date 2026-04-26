package com.dms.dto.response;

import com.dms.entity.InventoryRequest.RequestStatus;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class InventoryRequestResponse {
    private Long id;
    private Long dealerId;
    private String dealerName;
    private Long masterCarId;
    
    // Car details
    private String carName;
    private String carVariant;
    
    // Quantity fields
    @JsonProperty("requestedQuantity")
    private Integer quantity;
    
    private Integer approvedQuantity;
    
    private RequestStatus status;
    private String adminNotes;
    private String dealerNotes;
    
    // Date fields
    @JsonProperty("requestedDate")
    private LocalDateTime createdAt;
    
    @JsonProperty("processedDate")
    private LocalDateTime updatedAt;
}
