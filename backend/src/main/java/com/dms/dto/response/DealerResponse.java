package com.dms.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Dealer response DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DealerResponse {
    
    private Long id;
    private String dealerCode;
    private String businessName;
    private String contactPerson;
    private String phone;
    private String email; // From user
    private String address;
    private String city;
    private String state;
    private String country;
    private String pincode;
    private String gstNumber;
    
    @com.fasterxml.jackson.annotation.JsonProperty("active")
    private Boolean isActive;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
