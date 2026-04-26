-- ============================================
-- DMS Database Migration - SAFE VERSION
-- Add Audit Fields (created_by, updated_by)
-- Version: 1.0
-- Date: 2026-04-20
-- ============================================

-- This script safely adds audit fields only if they don't exist
-- It checks each table individually

-- ============================================
-- USERS TABLE
-- ============================================
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'users' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE users ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in users'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'users' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE users ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in users'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- DEALERS TABLE
-- ============================================
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'dealers' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE dealers ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in dealers'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'dealers' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE dealers ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in dealers'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- EMPLOYEES TABLE
-- ============================================
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'employees' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE employees ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in employees'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'employees' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE employees ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in employees'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- CUSTOMERS TABLE
-- ============================================
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'customers' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE customers ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in customers'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'customers' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE customers ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in customers'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- LEADS TABLE
-- ============================================
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'leads' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE leads ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in leads'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'leads' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE leads ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in leads'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- TEST_DRIVES TABLE
-- ============================================
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'test_drives' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE test_drives ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in test_drives'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'test_drives' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE test_drives ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in test_drives'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- BOOKINGS TABLE
-- ============================================
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE bookings ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in bookings'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE bookings ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in bookings'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- MASTER_CARS TABLE
-- ============================================
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'master_cars' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE master_cars ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in master_cars'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'master_cars' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE master_cars ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in master_cars'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- DEALER_INVENTORY TABLE
-- ============================================
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'dealer_inventory' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE dealer_inventory ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in dealer_inventory'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'dealer_inventory' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE dealer_inventory ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in dealer_inventory'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- INVENTORY_REQUESTS TABLE
-- ============================================
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'inventory_requests' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE inventory_requests ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in inventory_requests'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'inventory_requests' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE inventory_requests ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in inventory_requests'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- APP_CONFIG TABLE
-- ============================================
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'app_config' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE app_config ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in app_config'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'app_config' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE app_config ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in app_config'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- AUDIT_LOGS TABLE (Special case - may not have updated_at)
-- ============================================
-- First check if updated_at exists, if not add it
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'audit_logs' AND COLUMN_NAME = 'updated_at');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE audit_logs ADD COLUMN updated_at DATETIME(6) AFTER created_at', 
    'SELECT ''Column updated_at already exists in audit_logs'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- Now add created_by
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'audit_logs' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE audit_logs ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in audit_logs'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- Now add updated_by
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'audit_logs' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE audit_logs ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in audit_logs'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- PERMISSIONS TABLE
-- ============================================
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'permissions' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE permissions ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in permissions'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'permissions' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE permissions ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in permissions'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- ROLE_PERMISSIONS TABLE
-- ============================================
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'role_permissions' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE role_permissions ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in role_permissions'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'role_permissions' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE role_permissions ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in role_permissions'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- USER_SESSIONS TABLE
-- ============================================
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'user_sessions' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE user_sessions ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in user_sessions'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'user_sessions' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE user_sessions ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in user_sessions'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- IDEMPOTENCY_KEYS TABLE
-- ============================================
SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'idempotency_keys' AND COLUMN_NAME = 'created_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE idempotency_keys ADD COLUMN created_by VARCHAR(100) AFTER created_at', 
    'SELECT ''Column created_by already exists in idempotency_keys'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

SET @exist := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'dms_db' AND TABLE_NAME = 'idempotency_keys' AND COLUMN_NAME = 'updated_by');
SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE idempotency_keys ADD COLUMN updated_by VARCHAR(100) AFTER updated_at', 
    'SELECT ''Column updated_by already exists in idempotency_keys'' AS Info');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;

-- ============================================
-- Update existing records to have 'system' as creator
-- ============================================
UPDATE users SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;
UPDATE dealers SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;
UPDATE employees SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;
UPDATE customers SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;
UPDATE leads SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;
UPDATE test_drives SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;
UPDATE bookings SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;
UPDATE master_cars SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;
UPDATE dealer_inventory SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;
UPDATE inventory_requests SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;
UPDATE app_config SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;
UPDATE audit_logs SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;
UPDATE permissions SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;
UPDATE role_permissions SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;
UPDATE user_sessions SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;
UPDATE idempotency_keys SET created_by = 'system', updated_by = 'system' WHERE created_by IS NULL;

-- ============================================
-- Migration Complete
-- ============================================
SELECT 'Migration completed successfully!' AS Status;
