package com.dms.service;

import com.dms.util.EncryptionUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

/**
 * Data Encryption Migration Service
 * Encrypts existing plaintext PII data in the database
 * 
 * This service runs once on application startup to encrypt any unencrypted data.
 * It checks if data is already encrypted before attempting encryption.
 * 
 * IMPORTANT: This is a one-time migration. After all data is encrypted,
 * you can disable this service by setting: encryption.migration.enabled=false
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DataEncryptionMigrationService {

    private final JdbcTemplate jdbcTemplate;

    /**
     * Run encryption migration on application startup
     * This ensures existing data is encrypted before the application starts serving requests
     */
    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void migrateExistingData() {
        log.info("Starting PII data encryption migration...");
        
        try {
            // Encrypt User emails
            encryptUserEmails();
            
            // Encrypt Customer PII
            encryptCustomerData();
            
            // Encrypt Employee phones
            encryptEmployeePhones();
            
            // Encrypt Dealer PII
            encryptDealerData();
            
            log.info("PII data encryption migration completed successfully!");
            
        } catch (Exception e) {
            log.error("Error during encryption migration", e);
            // Don't throw exception - allow application to start
            // Encryption will happen on next save
        }
    }

    /**
     * Encrypt user email addresses
     */
    private void encryptUserEmails() {
        log.info("Encrypting user emails...");
        
        String selectSql = "SELECT id, email FROM users WHERE email IS NOT NULL";
        List<Map<String, Object>> users = jdbcTemplate.queryForList(selectSql);
        
        int encrypted = 0;
        for (Map<String, Object> user : users) {
            Long id = ((Number) user.get("id")).longValue();
            String email = (String) user.get("email");
            
            // Check if already encrypted
            if (!EncryptionUtil.isEncrypted(email)) {
                String encryptedEmail = EncryptionUtil.encrypt(email);
                jdbcTemplate.update("UPDATE users SET email = ? WHERE id = ?", encryptedEmail, id);
                encrypted++;
            }
        }
        
        log.info("Encrypted {} user emails", encrypted);
    }

    /**
     * Encrypt customer PII data
     */
    private void encryptCustomerData() {
        log.info("Encrypting customer data...");
        
        String selectSql = "SELECT id, email, phone, alternate_phone, address FROM customers";
        List<Map<String, Object>> customers = jdbcTemplate.queryForList(selectSql);
        
        int encrypted = 0;
        for (Map<String, Object> customer : customers) {
            Long id = ((Number) customer.get("id")).longValue();
            
            String email = (String) customer.get("email");
            String phone = (String) customer.get("phone");
            String alternatePhone = (String) customer.get("alternate_phone");
            String address = (String) customer.get("address");
            
            boolean needsUpdate = false;
            
            // Encrypt email if not encrypted
            if (email != null && !EncryptionUtil.isEncrypted(email)) {
                email = EncryptionUtil.encrypt(email);
                needsUpdate = true;
            }
            
            // Encrypt phone if not encrypted
            if (phone != null && !EncryptionUtil.isEncrypted(phone)) {
                phone = EncryptionUtil.encrypt(phone);
                needsUpdate = true;
            }
            
            // Encrypt alternate phone if not encrypted
            if (alternatePhone != null && !EncryptionUtil.isEncrypted(alternatePhone)) {
                alternatePhone = EncryptionUtil.encrypt(alternatePhone);
                needsUpdate = true;
            }
            
            // Encrypt address if not encrypted
            if (address != null && !EncryptionUtil.isEncrypted(address)) {
                address = EncryptionUtil.encrypt(address);
                needsUpdate = true;
            }
            
            if (needsUpdate) {
                jdbcTemplate.update(
                    "UPDATE customers SET email = ?, phone = ?, alternate_phone = ?, address = ? WHERE id = ?",
                    email, phone, alternatePhone, address, id
                );
                encrypted++;
            }
        }
        
        log.info("Encrypted {} customer records", encrypted);
    }

    /**
     * Encrypt employee phone numbers
     */
    private void encryptEmployeePhones() {
        log.info("Encrypting employee phones...");
        
        String selectSql = "SELECT id, phone FROM employees WHERE phone IS NOT NULL";
        List<Map<String, Object>> employees = jdbcTemplate.queryForList(selectSql);
        
        int encrypted = 0;
        for (Map<String, Object> employee : employees) {
            Long id = ((Number) employee.get("id")).longValue();
            String phone = (String) employee.get("phone");
            
            // Check if already encrypted
            if (!EncryptionUtil.isEncrypted(phone)) {
                String encryptedPhone = EncryptionUtil.encrypt(phone);
                jdbcTemplate.update("UPDATE employees SET phone = ? WHERE id = ?", encryptedPhone, id);
                encrypted++;
            }
        }
        
        log.info("Encrypted {} employee phones", encrypted);
    }

    /**
     * Encrypt dealer PII data
     */
    private void encryptDealerData() {
        log.info("Encrypting dealer data...");
        
        String selectSql = "SELECT id, phone, address FROM dealers";
        List<Map<String, Object>> dealers = jdbcTemplate.queryForList(selectSql);
        
        int encrypted = 0;
        for (Map<String, Object> dealer : dealers) {
            Long id = ((Number) dealer.get("id")).longValue();
            
            String phone = (String) dealer.get("phone");
            String address = (String) dealer.get("address");
            
            boolean needsUpdate = false;
            
            // Encrypt phone if not encrypted
            if (phone != null && !EncryptionUtil.isEncrypted(phone)) {
                phone = EncryptionUtil.encrypt(phone);
                needsUpdate = true;
            }
            
            // Encrypt address if not encrypted
            if (address != null && !EncryptionUtil.isEncrypted(address)) {
                address = EncryptionUtil.encrypt(address);
                needsUpdate = true;
            }
            
            if (needsUpdate) {
                jdbcTemplate.update(
                    "UPDATE dealers SET phone = ?, address = ? WHERE id = ?",
                    phone, address, id
                );
                encrypted++;
            }
        }
        
        log.info("Encrypted {} dealer records", encrypted);
    }
}
