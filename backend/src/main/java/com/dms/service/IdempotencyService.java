package com.dms.service;

import com.dms.entity.IdempotencyKey;
import com.dms.repository.IdempotencyKeyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Optional;

/**
 * Idempotency Service
 * Handles idempotency key storage and validation for POST/PUT operations
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class IdempotencyService {

    private final IdempotencyKeyRepository idempotencyKeyRepository;

    /**
     * Check if idempotency key exists and return cached response
     */
    @Transactional(readOnly = true)
    public Optional<IdempotencyKey> findByKey(String idempotencyKey) {
        return idempotencyKeyRepository.findByIdempotencyKey(idempotencyKey)
                .filter(key -> key.getExpiresAt().isAfter(LocalDateTime.now()));
    }

    /**
     * Store idempotency key with response
     */
    @Transactional
    public IdempotencyKey store(String idempotencyKey, String requestBody, String responseBody, 
                                 int statusCode, String httpMethod, String endpoint) {
        
        String requestHash = hashRequest(requestBody);
        
        IdempotencyKey key = new IdempotencyKey();
        key.setIdempotencyKey(idempotencyKey);
        key.setRequestHash(requestHash);
        key.setResponseBody(responseBody);
        key.setResponseStatus(statusCode);
        key.setHttpMethod(httpMethod);
        key.setEndpoint(endpoint);
        key.setCreatedAt(LocalDateTime.now());
        key.setExpiresAt(LocalDateTime.now().plusHours(24));
        
        return idempotencyKeyRepository.save(key);
    }

    /**
     * Validate idempotency key against request body
     * Returns true if key is valid and request matches
     */
    @Transactional(readOnly = true)
    public boolean validateKey(String idempotencyKey, String requestBody) {
        Optional<IdempotencyKey> existingKey = findByKey(idempotencyKey);
        
        if (existingKey.isEmpty()) {
            return true; // New key, valid
        }
        
        String requestHash = hashRequest(requestBody);
        String existingHash = existingKey.get().getRequestHash();
        
        // If hashes match, it's the same request (idempotent)
        // If hashes don't match, it's a conflict (same key, different data)
        return requestHash.equals(existingHash);
    }

    /**
     * Hash request body for comparison
     */
    private String hashRequest(String requestBody) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(requestBody.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            log.error("SHA-256 algorithm not available", e);
            throw new RuntimeException("Failed to hash request", e);
        }
    }

    /**
     * Cleanup expired idempotency keys (runs daily at 2 AM)
     */
    @Scheduled(cron = "0 0 2 * * *")
    @Transactional
    public void cleanupExpiredKeys() {
        log.info("Starting cleanup of expired idempotency keys");
        int deleted = idempotencyKeyRepository.deleteExpiredKeys(LocalDateTime.now());
        log.info("Cleaned up {} expired idempotency keys", deleted);
    }

    /**
     * Get total count of stored keys (for monitoring)
     */
    @Transactional(readOnly = true)
    public long getKeyCount() {
        return idempotencyKeyRepository.count();
    }
}
