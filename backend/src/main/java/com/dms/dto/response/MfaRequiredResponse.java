package com.dms.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * MFA Required Response
 * Returned when MFA is enabled and OTP verification is required
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MfaRequiredResponse {
    
    private boolean mfaRequired;
    private String message;
    private Long userId;
    private String email;
    private long expiresInSeconds;
    
    /**
     * Create MFA required response
     */
    public static MfaRequiredResponse create(Long userId, String email, long expiresInSeconds) {
        return MfaRequiredResponse.builder()
                .mfaRequired(true)
                .message("MFA verification required. Please enter the OTP sent to your email.")
                .userId(userId)
                .email(maskEmail(email))
                .expiresInSeconds(expiresInSeconds)
                .build();
    }
    
    /**
     * Mask email for security (show only first 2 chars and domain)
     * Example: john.doe@example.com -> jo***@example.com
     */
    private static String maskEmail(String email) {
        if (email == null || email.length() < 3) {
            return "***";
        }
        
        int atIndex = email.indexOf('@');
        if (atIndex <= 0) {
            return "***";
        }
        
        String localPart = email.substring(0, atIndex);
        String domain = email.substring(atIndex);
        
        if (localPart.length() <= 2) {
            return localPart.charAt(0) + "***" + domain;
        }
        
        return localPart.substring(0, 2) + "***" + domain;
    }
}
