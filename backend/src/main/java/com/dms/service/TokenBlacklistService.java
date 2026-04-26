package com.dms.service;

import com.dms.entity.BlacklistedToken;
import com.dms.repository.BlacklistedTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;

/**
 * Service for managing JWT token blacklist
 * Handles token invalidation and cleanup
 * Uses SHA-256 hashing for efficient token storage and lookup
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TokenBlacklistService {

    private final BlacklistedTokenRepository blacklistedTokenRepository;

    /**
     * Add a token to the blacklist
     * 
     * @param token The JWT token to blacklist
     * @param userId The user ID who owns the token
     * @param expirationDate The token's expiration date
     * @param reason The reason for blacklisting (e.g., "LOGOUT", "SECURITY")
     */
    @Transactional
    public void blacklistToken(String token, Long userId, Date expirationDate, String reason) {
        // Convert Date to LocalDateTime
        LocalDateTime expiration = expirationDate.toInstant()
                .atZone(ZoneId.systemDefault())
                .toLocalDateTime();

        // Generate SHA-256 hash of the token
        String tokenHash = generateTokenHash(token);

        // Create blacklisted token entry
        BlacklistedToken blacklistedToken = BlacklistedToken.builder()
                .token(token)
                .tokenHash(tokenHash)
                .userId(userId)
                .expirationDate(expiration)
                .reason(reason)
                .build();

        blacklistedTokenRepository.save(blacklistedToken);
        
        log.info("Token blacklisted for user: {} (reason: {})", userId, reason);
    }

    /**
     * Check if a token is blacklisted
     * 
     * @param token The JWT token to check
     * @return true if token is blacklisted, false otherwise
     */
    @Transactional(readOnly = true)
    public boolean isTokenBlacklisted(String token) {
        String tokenHash = generateTokenHash(token);
        return blacklistedTokenRepository.existsByTokenHash(tokenHash);
    }

    /**
     * Generate SHA-256 hash of a token
     * 
     * @param token The token to hash
     * @return Hexadecimal string representation of the hash
     */
    private String generateTokenHash(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            
            // Convert bytes to hexadecimal string
            StringBuilder hexString = new StringBuilder();
            for (byte b : hashBytes) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) {
                    hexString.append('0');
                }
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            // SHA-256 should always be available
            throw new RuntimeException("SHA-256 algorithm not available", e);
        }
    }

    /**
     * Cleanup expired tokens from blacklist
     * Runs every hour to remove tokens that have already expired
     * This prevents the blacklist table from growing indefinitely
     */
    @Scheduled(cron = "0 0 * * * *") // Every hour at minute 0
    @Transactional
    public void cleanupExpiredTokens() {
        LocalDateTime now = LocalDateTime.now();
        
        // Count expired tokens before deletion
        long expiredCount = blacklistedTokenRepository.countExpiredTokens(now);
        
        if (expiredCount > 0) {
            // Delete expired tokens
            int deletedCount = blacklistedTokenRepository.deleteExpiredTokens(now);
            log.info("Cleaned up {} expired tokens from blacklist", deletedCount);
        }
    }

    /**
     * Get total count of blacklisted tokens (for monitoring)
     */
    @Transactional(readOnly = true)
    public long getBlacklistedTokenCount() {
        return blacklistedTokenRepository.count();
    }
}
