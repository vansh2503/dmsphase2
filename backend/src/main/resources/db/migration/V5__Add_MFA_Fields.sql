-- Migration: Add MFA (Multi-Factor Authentication) fields to users table
-- Version: V5
-- Description: Adds mfa_enabled and mfa_secret columns for OTP-based MFA

-- Add mfa_enabled column (default FALSE)
ALTER TABLE users 
ADD COLUMN mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE 
COMMENT 'Flag to enable/disable MFA for user';

-- Add mfa_secret column (for future TOTP implementation)
ALTER TABLE users 
ADD COLUMN mfa_secret VARCHAR(100) NULL 
COMMENT 'Secret key for MFA (TOTP/OTP generation)';

-- Add index for MFA enabled users (for faster queries)
CREATE INDEX idx_mfa_enabled ON users(mfa_enabled);

-- Update existing users to have MFA disabled by default
UPDATE users SET mfa_enabled = FALSE WHERE mfa_enabled IS NULL;

-- Log migration
INSERT INTO audit_log (user_id, action, entity_type, entity_id, ip_address, user_agent, status_code, created_at)
VALUES (1, 'MIGRATION_V5_MFA_FIELDS', 'SYSTEM', 0, '127.0.0.1', 'Flyway Migration', 200, NOW());
