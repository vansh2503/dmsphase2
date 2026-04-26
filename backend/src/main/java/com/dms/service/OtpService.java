package com.dms.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * OTP (One-Time Password) Service
 * Generates and validates OTPs for Multi-Factor Authentication
 * 
 * Features:
 * - 6-digit OTP generation
 * - 5-minute expiry
 * - In-memory storage (for simplicity)
 * - Console logging (instead of email for now)
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class OtpService {

    // In-memory storage for OTPs
    // Key: userId, Value: OtpData
    private final Map<Long, OtpData> otpStore = new ConcurrentHashMap<>();

    private static final int OTP_LENGTH = 6;
    private static final int OTP_EXPIRY_MINUTES = 5;

    /**
     * Generate OTP for user
     * 
     * @param userId User ID
     * @param email User email (for logging)
     * @return Generated OTP
     */
    public String generateOtp(Long userId, String email) {
        // Generate 6-digit OTP
        String otp = generateRandomOtp();
        
        // Store OTP with expiry time
        LocalDateTime expiryTime = LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES);
        otpStore.put(userId, new OtpData(otp, expiryTime));
        
        // Log OTP to console (instead of sending email)
        log.info("========================================");
        log.info("OTP GENERATED FOR USER");
        log.info("========================================");
        log.info("User ID: {}", userId);
        log.info("Email: {}", email);
        log.info("OTP: {}", otp);
        log.info("Expires at: {}", expiryTime);
        log.info("Valid for: {} minutes", OTP_EXPIRY_MINUTES);
        log.info("========================================");
        
        return otp;
    }

    /**
     * Validate OTP for user
     * 
     * @param userId User ID
     * @param otp OTP to validate
     * @return true if OTP is valid, false otherwise
     */
    public boolean validateOtp(Long userId, String otp) {
        OtpData otpData = otpStore.get(userId);
        
        if (otpData == null) {
            log.warn("No OTP found for user ID: {}", userId);
            return false;
        }
        
        // Check if OTP has expired
        if (LocalDateTime.now().isAfter(otpData.getExpiryTime())) {
            log.warn("OTP expired for user ID: {}", userId);
            otpStore.remove(userId);
            return false;
        }
        
        // Validate OTP
        boolean isValid = otpData.getOtp().equals(otp);
        
        if (isValid) {
            log.info("OTP validated successfully for user ID: {}", userId);
            // Remove OTP after successful validation (one-time use)
            otpStore.remove(userId);
        } else {
            log.warn("Invalid OTP for user ID: {}", userId);
        }
        
        return isValid;
    }

    /**
     * Invalidate OTP for user (e.g., on logout or cancel)
     * 
     * @param userId User ID
     */
    public void invalidateOtp(Long userId) {
        otpStore.remove(userId);
        log.info("OTP invalidated for user ID: {}", userId);
    }

    /**
     * Check if OTP exists and is valid for user
     * 
     * @param userId User ID
     * @return true if OTP exists and not expired
     */
    public boolean hasValidOtp(Long userId) {
        OtpData otpData = otpStore.get(userId);
        
        if (otpData == null) {
            return false;
        }
        
        // Check if expired
        if (LocalDateTime.now().isAfter(otpData.getExpiryTime())) {
            otpStore.remove(userId);
            return false;
        }
        
        return true;
    }

    /**
     * Get remaining time for OTP in seconds
     * 
     * @param userId User ID
     * @return Remaining seconds, or 0 if no valid OTP
     */
    public long getRemainingSeconds(Long userId) {
        OtpData otpData = otpStore.get(userId);
        
        if (otpData == null) {
            return 0;
        }
        
        LocalDateTime now = LocalDateTime.now();
        if (now.isAfter(otpData.getExpiryTime())) {
            otpStore.remove(userId);
            return 0;
        }
        
        return java.time.Duration.between(now, otpData.getExpiryTime()).getSeconds();
    }

    /**
     * Generate random 6-digit OTP
     */
    private String generateRandomOtp() {
        SecureRandom random = new SecureRandom();
        int otp = 100000 + random.nextInt(900000); // 6-digit number
        return String.valueOf(otp);
    }

    /**
     * Inner class to store OTP data
     */
    private static class OtpData {
        private final String otp;
        private final LocalDateTime expiryTime;

        public OtpData(String otp, LocalDateTime expiryTime) {
            this.otp = otp;
            this.expiryTime = expiryTime;
        }

        public String getOtp() {
            return otp;
        }

        public LocalDateTime getExpiryTime() {
            return expiryTime;
        }
    }
}
