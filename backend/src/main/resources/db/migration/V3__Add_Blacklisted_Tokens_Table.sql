-- ============================================
-- DMS Database Migration - V3
-- Add Blacklisted Tokens Table
-- Version: 3.0
-- Date: 2026-04-26
-- Description: JWT Token Blacklist for logout functionality
-- ============================================

-- Create blacklisted_tokens table
CREATE TABLE IF NOT EXISTS blacklisted_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    token TEXT NOT NULL,
    token_hash VARCHAR(64) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    blacklisted_at DATETIME(6) NOT NULL,
    expiration_date DATETIME(6) NOT NULL,
    reason VARCHAR(100),
    
    INDEX idx_token_hash (token_hash),
    INDEX idx_expiration (expiration_date),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add comment
ALTER TABLE blacklisted_tokens COMMENT = 'Stores invalidated JWT tokens (logged out tokens)';

-- ============================================
-- Migration Complete
-- ============================================
SELECT 'V3 Migration: Blacklisted tokens table created successfully!' AS Status;
