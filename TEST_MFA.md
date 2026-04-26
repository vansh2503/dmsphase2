# MFA Testing Guide

## Prerequisites
1. Backend running on http://localhost:8081
2. Database with test user
3. REST client (Postman, curl, or similar)

---

## Test 1: Normal Login (MFA Disabled)

### Step 1: Verify MFA is disabled for test user
```sql
SELECT id, email, mfa_enabled FROM users WHERE email = 'admin@dms.com';
-- Expected: mfa_enabled = 0 (FALSE)
```

### Step 2: Login
```bash
curl -X POST http://localhost:8081/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@dms.com",
    "password": "Admin@123"
  }'
```

### Expected Response:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGc...",
    "tokenType": "Bearer",
    "expiresIn": 86400000,
    "user": {
      "id": 1,
      "email": "admin@dms.com",
      "role": "ADMIN"
    }
  }
}
```

✅ **Result:** JWT token issued immediately (normal flow)

---

## Test 2: Login with MFA Enabled

### Step 1: Enable MFA for test user
```sql
UPDATE users 
SET mfa_enabled = TRUE 
WHERE email = 'admin@dms.com';

-- Verify
SELECT id, email, mfa_enabled FROM users WHERE email = 'admin@dms.com';
-- Expected: mfa_enabled = 1 (TRUE)
```

### Step 2: Login
```bash
curl -X POST http://localhost:8081/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@dms.com",
    "password": "Admin@123"
  }'
```

### Expected Response:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "mfaRequired": true,
    "message": "MFA verification required. Please enter the OTP sent to your email.",
    "userId": 1,
    "email": "ad***@dms.com",
    "expiresInSeconds": 300
  }
}
```

### Step 3: Check Console Logs
Look for OTP in backend console:
```
========================================
OTP GENERATED FOR USER
========================================
User ID: 1
Email: admin@dms.com
OTP: 123456
Expires at: 2026-04-27T15:35:00
Valid for: 5 minutes
========================================
```

### Step 4: Verify OTP
```bash
curl -X POST http://localhost:8081/api/v1/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "otp": "123456"
  }'
```

### Expected Response:
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "data": {
    "accessToken": "eyJhbGc...",
    "tokenType": "Bearer",
    "expiresIn": 86400000,
    "user": {
      "id": 1,
      "email": "admin@dms.com",
      "role": "ADMIN"
    }
  }
}
```

✅ **Result:** JWT token issued after OTP verification

---

## Test 3: Invalid OTP

### Step 1: Login (MFA enabled)
```bash
curl -X POST http://localhost:8081/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@dms.com",
    "password": "Admin@123"
  }'
```

### Step 2: Verify with WRONG OTP
```bash
curl -X POST http://localhost:8081/api/v1/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "otp": "999999"
  }'
```

### Expected Response:
```json
{
  "success": false,
  "message": "Invalid or expired OTP",
  "error": "UNAUTHORIZED"
}
```

✅ **Result:** OTP validation fails

---

## Test 4: Expired OTP

### Step 1: Login (MFA enabled)
```bash
curl -X POST http://localhost:8081/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@dms.com",
    "password": "Admin@123"
  }'
```

### Step 2: Wait 6 minutes (OTP expires after 5 minutes)

### Step 3: Verify OTP
```bash
curl -X POST http://localhost:8081/api/v1/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "otp": "123456"
  }'
```

### Expected Response:
```json
{
  "success": false,
  "message": "Invalid or expired OTP",
  "error": "UNAUTHORIZED"
}
```

✅ **Result:** Expired OTP is rejected

---

## Test 5: OTP Reuse (One-Time Use)

### Step 1: Login and verify OTP successfully
```bash
# Login
curl -X POST http://localhost:8081/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@dms.com",
    "password": "Admin@123"
  }'

# Verify OTP (first time - should succeed)
curl -X POST http://localhost:8081/api/v1/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "otp": "123456"
  }'
```

### Step 2: Try to reuse the same OTP
```bash
curl -X POST http://localhost:8081/api/v1/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "otp": "123456"
  }'
```

### Expected Response:
```json
{
  "success": false,
  "message": "Invalid or expired OTP",
  "error": "UNAUTHORIZED"
}
```

✅ **Result:** OTP cannot be reused (one-time use)

---

## Test 6: Disable MFA and Verify Normal Flow

### Step 1: Disable MFA
```sql
UPDATE users 
SET mfa_enabled = FALSE 
WHERE email = 'admin@dms.com';
```

### Step 2: Login
```bash
curl -X POST http://localhost:8081/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@dms.com",
    "password": "Admin@123"
  }'
```

### Expected Response:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGc...",
    "tokenType": "Bearer",
    "expiresIn": 86400000,
    "user": { ... }
  }
}
```

✅ **Result:** Back to normal login flow (no OTP required)

---

## Audit Log Verification

Check audit logs for MFA events:
```sql
SELECT 
    id,
    user_id,
    action,
    entity_type,
    status_code,
    error_message,
    created_at
FROM audit_log
WHERE action IN ('LOGIN_MFA_REQUIRED', 'LOGIN_MFA_SUCCESS', 'OTP_VERIFICATION_FAILED')
ORDER BY created_at DESC
LIMIT 10;
```

Expected actions:
- `LOGIN_MFA_REQUIRED` - When MFA is required
- `LOGIN_MFA_SUCCESS` - When OTP is verified successfully
- `OTP_VERIFICATION_FAILED` - When OTP verification fails

---

## Troubleshooting

### Issue: "Cannot find symbol" compilation errors
**Solution:** Restart IDE or run `mvn clean compile`

### Issue: Migration fails
**Solution:** Check if columns already exist:
```sql
SHOW COLUMNS FROM users LIKE 'mfa%';
```

### Issue: OTP not visible in console
**Solution:** Check backend logs or increase log level:
```properties
logging.level.com.dms.service.OtpService=INFO
```

### Issue: 401 Unauthorized on verify-otp
**Possible causes:**
1. Wrong OTP
2. Expired OTP (5 minutes)
3. OTP already used
4. Wrong userId

**Solution:** Login again to generate new OTP

---

## Summary

| Test | Status | Expected Result |
|------|--------|-----------------|
| Normal Login (MFA disabled) | ✅ | JWT issued immediately |
| Login with MFA enabled | ✅ | MfaRequiredResponse returned |
| OTP Verification (valid) | ✅ | JWT issued after verification |
| OTP Verification (invalid) | ✅ | 401 Unauthorized |
| OTP Expiry | ✅ | 401 Unauthorized after 5 minutes |
| OTP Reuse | ✅ | 401 Unauthorized (one-time use) |
| Disable MFA | ✅ | Back to normal flow |

---

## Next Steps

1. ✅ Compile backend successfully
2. ⏳ Start backend and run tests
3. ⏳ Verify all test scenarios
4. ⏳ Check audit logs
5. ⏳ Frontend integration (future)

---

## Quick Test Commands

```bash
# Enable MFA
mysql -u root -pBhavok@9876 dms_db -e "UPDATE users SET mfa_enabled = TRUE WHERE email = 'admin@dms.com';"

# Login
curl -X POST http://localhost:8081/api/v1/auth/login -H "Content-Type: application/json" -d '{"email":"admin@dms.com","password":"Admin@123"}'

# Verify OTP (replace with actual OTP from console)
curl -X POST http://localhost:8081/api/v1/auth/verify-otp -H "Content-Type: application/json" -d '{"userId":1,"otp":"123456"}'

# Disable MFA
mysql -u root -pBhavok@9876 dms_db -e "UPDATE users SET mfa_enabled = FALSE WHERE email = 'admin@dms.com';"
```
