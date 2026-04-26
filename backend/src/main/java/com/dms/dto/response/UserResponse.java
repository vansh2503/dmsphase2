package com.dms.dto.response;

import com.dms.entity.enums.Role;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * User response DTO
 * Never expose password or sensitive data
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UserResponse {
    
    private Long id;
    private String uuid;
    private String email;
    private Role role;
    
    @com.fasterxml.jackson.annotation.JsonProperty("active")
    private Boolean isActive;
    
    private LocalDateTime lastLogin;
    private LocalDateTime createdAt;
}
