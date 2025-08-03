-- Add security fields to users table
-- Migration: 20250101000000-enhance-user-security

-- Add role column
ALTER TABLE users ADD COLUMN role ENUM('user', 'admin', 'manager') DEFAULT 'user' NOT NULL;

-- Add email verification timestamp
ALTER TABLE users ADD COLUMN emailVerifiedAt DATETIME NULL;

-- Add last login tracking
ALTER TABLE users ADD COLUMN lastLoginAt DATETIME NULL;
ALTER TABLE users ADD COLUMN lastLoginIP VARCHAR(45) NULL;

-- Add account status
ALTER TABLE users ADD COLUMN isActive BOOLEAN DEFAULT TRUE;

-- Add password change tracking
ALTER TABLE users ADD COLUMN passwordChangedAt DATETIME NULL;

-- Add failed login tracking
ALTER TABLE users ADD COLUMN failedLoginAttempts INT DEFAULT 0;
ALTER TABLE users ADD COLUMN lastFailedLoginAt DATETIME NULL;
ALTER TABLE users ADD COLUMN accountLockedAt DATETIME NULL;

-- Add security questions (JSON)
ALTER TABLE users ADD COLUMN securityQuestions JSON NULL;

-- Add two-factor authentication fields
ALTER TABLE users ADD COLUMN twoFactorEnabled BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN twoFactorSecret VARCHAR(255) NULL;

-- Add indexes for better performance
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_isVerified ON users(isVerified);
CREATE INDEX idx_users_isActive ON users(isActive);
CREATE INDEX idx_users_lastLoginAt ON users(lastLoginAt); 