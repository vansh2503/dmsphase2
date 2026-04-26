package com.dms.util;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Base64;

/**
 * Encryption Utility for PII Data
 * Uses AES-256-GCM for secure encryption of sensitive data
 * 
 * Features:
 * - AES-256 encryption with GCM mode (authenticated encryption)
 * - Random IV (Initialization Vector) for each encryption
 * - Base64 encoding for database storage
 * - Thread-safe implementation
 */
@Component
@Slf4j
public class EncryptionUtil {

    private static final String ALGORITHM = "AES/GCM/NoPadding";
    private static final int GCM_IV_LENGTH = 12; // 96 bits
    private static final int GCM_TAG_LENGTH = 128; // 128 bits
    
    private static String encryptionKey;

    /**
     * Set encryption key from application properties
     * Key should be 32 bytes (256 bits) for AES-256
     */
    @Value("${encryption.key:MySecureEncryptionKey1234567890!}")
    public void setEncryptionKey(String key) {
        encryptionKey = key;
    }

    /**
     * Encrypt plaintext using AES-256-GCM
     * 
     * @param plaintext The text to encrypt
     * @return Base64 encoded encrypted data with IV prepended
     */
    public static String encrypt(String plaintext) {
        if (plaintext == null || plaintext.isEmpty()) {
            return plaintext;
        }

        try {
            // Generate random IV
            byte[] iv = new byte[GCM_IV_LENGTH];
            SecureRandom random = new SecureRandom();
            random.nextBytes(iv);

            // Create cipher
            Cipher cipher = Cipher.getInstance(ALGORITHM);
            SecretKey secretKey = getSecretKey();
            GCMParameterSpec parameterSpec = new GCMParameterSpec(GCM_TAG_LENGTH, iv);
            cipher.init(Cipher.ENCRYPT_MODE, secretKey, parameterSpec);

            // Encrypt
            byte[] encryptedData = cipher.doFinal(plaintext.getBytes(StandardCharsets.UTF_8));

            // Combine IV and encrypted data
            ByteBuffer byteBuffer = ByteBuffer.allocate(iv.length + encryptedData.length);
            byteBuffer.put(iv);
            byteBuffer.put(encryptedData);

            // Encode to Base64 for storage
            return Base64.getEncoder().encodeToString(byteBuffer.array());

        } catch (Exception e) {
            log.error("Encryption failed", e);
            throw new RuntimeException("Failed to encrypt data", e);
        }
    }

    /**
     * Decrypt ciphertext using AES-256-GCM
     * 
     * @param ciphertext Base64 encoded encrypted data with IV prepended
     * @return Decrypted plaintext
     */
    public static String decrypt(String ciphertext) {
        if (ciphertext == null || ciphertext.isEmpty()) {
            return ciphertext;
        }

        try {
            // Decode from Base64
            byte[] decodedData = Base64.getDecoder().decode(ciphertext);

            // Extract IV and encrypted data
            ByteBuffer byteBuffer = ByteBuffer.wrap(decodedData);
            byte[] iv = new byte[GCM_IV_LENGTH];
            byteBuffer.get(iv);
            byte[] encryptedData = new byte[byteBuffer.remaining()];
            byteBuffer.get(encryptedData);

            // Create cipher
            Cipher cipher = Cipher.getInstance(ALGORITHM);
            SecretKey secretKey = getSecretKey();
            GCMParameterSpec parameterSpec = new GCMParameterSpec(GCM_TAG_LENGTH, iv);
            cipher.init(Cipher.DECRYPT_MODE, secretKey, parameterSpec);

            // Decrypt
            byte[] decryptedData = cipher.doFinal(encryptedData);
            return new String(decryptedData, StandardCharsets.UTF_8);

        } catch (Exception e) {
            log.error("Decryption failed", e);
            throw new RuntimeException("Failed to decrypt data", e);
        }
    }

    /**
     * Get secret key from configured encryption key
     * Ensures key is exactly 32 bytes for AES-256
     */
    private static SecretKey getSecretKey() {
        try {
            // Ensure key is exactly 32 bytes (256 bits)
            byte[] keyBytes = encryptionKey.getBytes(StandardCharsets.UTF_8);
            byte[] normalizedKey = new byte[32];
            
            if (keyBytes.length >= 32) {
                System.arraycopy(keyBytes, 0, normalizedKey, 0, 32);
            } else {
                System.arraycopy(keyBytes, 0, normalizedKey, 0, keyBytes.length);
                // Pad with zeros if key is shorter than 32 bytes
            }
            
            return new SecretKeySpec(normalizedKey, "AES");
        } catch (Exception e) {
            log.error("Failed to create secret key", e);
            throw new RuntimeException("Failed to create secret key", e);
        }
    }

    /**
     * Check if a string is encrypted (Base64 encoded)
     * This is a heuristic check - not 100% accurate
     */
    public static boolean isEncrypted(String value) {
        if (value == null || value.isEmpty()) {
            return false;
        }
        
        try {
            // Try to decode as Base64
            byte[] decoded = Base64.getDecoder().decode(value);
            // Encrypted data should be at least IV length + some data
            return decoded.length > GCM_IV_LENGTH;
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
}
