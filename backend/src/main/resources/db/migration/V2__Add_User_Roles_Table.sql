-- Migration: Add user_roles table for multiple roles support
-- Version: V2
-- Description: Creates junction table to support multiple roles per user

-- Create user_roles junction table
CREATE TABLE IF NOT EXISTS user_roles (
    user_id BIGINT NOT NULL,
    role VARCHAR(20) NOT NULL,
    PRIMARY KEY (user_id, role),
    CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON user_roles(role);

-- Migrate existing data: Copy primary role to user_roles table
-- This ensures backward compatibility
INSERT INTO user_roles (user_id, role)
SELECT id, role FROM users 
WHERE role IS NOT NULL 
AND NOT EXISTS (
    SELECT 1 FROM user_roles ur 
    WHERE ur.user_id = users.id AND ur.role = users.role
);

-- Add table comment
COMMENT ON TABLE user_roles IS 'Junction table for user multiple roles support. Allows users (especially employees) to have multiple roles.';
COMMENT ON COLUMN user_roles.user_id IS 'Foreign key to users table';
COMMENT ON COLUMN user_roles.role IS 'Role assigned to user (ADMIN, DEALER, EMPLOYEE)';
