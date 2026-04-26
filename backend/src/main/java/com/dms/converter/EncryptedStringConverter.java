package com.dms.converter;

import com.dms.util.EncryptionUtil;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import lombok.extern.slf4j.Slf4j;

/**
 * JPA AttributeConverter for automatic encryption/decryption of String fields
 * 
 * Usage:
 * Apply @Convert(converter = EncryptedStringConverter.class) to entity fields
 * 
 * Features:
 * - Automatically encrypts data before saving to database
 * - Automatically decrypts data when fetching from database
 * - Handles null values gracefully
 * - Transparent to application code
 * 
 * Example:
 * @Convert(converter = EncryptedStringConverter.class)
 * @Column(name = "email")
 * private String email;
 */
@Converter
@Slf4j
public class EncryptedStringConverter implements AttributeConverter<String, String> {

    /**
     * Convert entity attribute to database column
     * Encrypts the plaintext before storing
     * 
     * @param attribute The plaintext value from entity
     * @return Encrypted value for database
     */
    @Override
    public String convertToDatabaseColumn(String attribute) {
        if (attribute == null) {
            return null;
        }

        try {
            String encrypted = EncryptionUtil.encrypt(attribute);
            log.debug("Encrypted field for database storage");
            return encrypted;
        } catch (Exception e) {
            log.error("Failed to encrypt attribute", e);
            // In production, you might want to throw an exception here
            // For now, we'll return the original value to prevent data loss
            return attribute;
        }
    }

    /**
     * Convert database column to entity attribute
     * Decrypts the ciphertext after fetching
     * 
     * @param dbData The encrypted value from database
     * @return Decrypted plaintext for entity
     */
    @Override
    public String convertToEntityAttribute(String dbData) {
        if (dbData == null) {
            return null;
        }

        try {
            String decrypted = EncryptionUtil.decrypt(dbData);
            log.debug("Decrypted field from database");
            return decrypted;
        } catch (Exception e) {
            log.error("Failed to decrypt attribute", e);
            // If decryption fails, return the original value
            // This handles cases where data might not be encrypted yet
            return dbData;
        }
    }
}
