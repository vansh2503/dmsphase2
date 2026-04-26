package com.dms.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Employee response DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class EmployeeResponse {
    
    private Long id;
    private Long dealerId;
    private String dealerName;
    private String employeeCode;
    private String firstName;
    private String lastName;
    private String fullName;
    private String email; // From user
    private String phone;
    private String designation;
    private LocalDate dateOfJoining;
    private BigDecimal salary;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Role information
    private String role; // Primary role
    private java.util.Set<String> roles; // All roles
}
