package com.dms.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DealerInventoryResponse {
    private Long id;
    private Long dealerId;
    private String dealerName;
    private Long masterCarId;
    private String carFullName;
    private Integer quantityAssigned;
    private Integer quantityAvailable;
    private Integer quantitySold;
    
    private String make;
    private String model;
    private String variant;
    private Integer year;
    private BigDecimal price;
    
    private LocalDateTime updatedAt;
}
