-- ============================================
-- DMS Database Migration - V4
-- Increase Column Sizes for PII Encryption
-- Version: 4.0
-- Date: 2026-04-27
-- Description: Increase column sizes to accommodate encrypted data
-- ============================================

-- Users table - increase email column size
ALTER TABLE users MODIFY COLUMN email VARCHAR(500) NOT NULL;

-- Customers table - increase PII column sizes
ALTER TABLE customers MODIFY COLUMN email VARCHAR(500);
ALTER TABLE customers MODIFY COLUMN phone VARCHAR(200) NOT NULL;
ALTER TABLE customers MODIFY COLUMN alternate_phone VARCHAR(200);
ALTER TABLE customers MODIFY COLUMN address TEXT;

-- Employees table - increase phone column size
ALTER TABLE employees MODIFY COLUMN phone VARCHAR(200) NOT NULL;

-- Dealers table - increase PII column sizes
ALTER TABLE dealers MODIFY COLUMN phone VARCHAR(200) NOT NULL;
ALTER TABLE dealers MODIFY COLUMN address TEXT;

-- ============================================
-- Migration Complete
-- ============================================
SELECT 'V4 Migration: Column sizes increased for encryption!' AS Status;
