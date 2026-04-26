# Multi-Factor Authentication (MFA) Implementation

## Overview
Implemented OTP-based Multi-Factor Authentication (MFA) for enhanced security. MFA is **optional** and can be enabled/disabled per user.

## Implementation Date
April 27, 2026

---

## Features

### 1. **OTP Generation**
- 6-digit random OTP
- 5-minute expiry
- Secure random number generation
- Console logging (instead of email for now)

### 2. **MFA Flow**
1. User enters credentials (email + password)
2. If MFA disabled → Issue JWT immediately (existing flow)
3. If MFA enabled → Generate OTP, return `MfaRequiredResponse` (no JWT yet)
4. User enters OTP
5. Verify OTP → Issue JWT on success

### 3. **Database Schema**
Added to `users` table:
- `mfa_enabled` (BOOLEAN, default FALSE)
- `mfa_secret` (VARCHAR(100), nullable)

### 4. **Security Features**
- OTP is one-time use (deleted after validation)
- OTP expires after 5 minutes
- Failed OTP attempts are logged
- Email masking in response (e.g., `jo***@example.com`)

---

## API Endpoints

### 1. Login (Modified)
**Endpoint:** `POST /api/v1/auth/login`

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (MFA Disabled):**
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

**Response (MFA Enabled):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "mfaRequired": true,
    "message": "MFA verification required. Please enter the OTP sent to your email.",
    "userId": 123,
    "email": "jo***@example.com",
    "expiresInSeconds": 300
  }
}
```

### 2. Verify OTP (New)
**Endpoint:** `POST /api/v1/auth/verify-otp`

**Request:**
```json
{
  "userId": 123,
  "otp": "123456"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "data": {
    "accessToken": "eyJhbGc...",
    "tokenType": "Bearer",
    "expiresIn": 86400000,
    "user": { ... }
  }
}
```

**Response (Failure):**
```json
{
  "success": false,
  "message": "Invalid or expired OTP",
  "error": "UNAUTHORIZED"
}
```

---

## Files Modified/Created

### Created Files
1. **`backend/src/main/java/com/dms/service/OtpService.java`**
   - OTP generation and validation
   - In-memory storage (ConcurrentHashMap)
   - Console logging

2. **`backend/src/main/java/com/dms/dto/response/MfaRequiredResponse.java`**
   - Response DTO for MFA required scenario
   - Email masking utility

3. **`backend/src/main/java/com/dms/dto/request/VerifyOtpRequest.java`**
   - Request DTO for OTP verification
   - Validation: 6-digit numeric OTP

4. **`backend/src/main/resources/db/migration/V5__Add_MFA_Fields.sql`**
   - Database migration for MFA fields

### Modified Files
1. **`backend/src/main/java/com/dms/entity/User.java`**
   - Added `mfaEnabled` field (Boolean, default FALSE)
   - Added `mfaSecret` field (String, nullable)

2. **`backend/src/main/java/com/dms/service/AuthService.java`**
   - Modified `login()` method to check MFA status
   - Added `verifyOtp()` method for OTP verification
   - Added `OtpService` dependency

3. **`backend/src/main/java/com/dms/controller/AuthController.java`**
   - Modified `/login` endpoint to return `Object` (AuthResponse or MfaRequiredResponse)
   - Added `/verify-otp` endpoint

---

## Configuration

### Enable MFA for a User
Update the `users` table:
```sql
UPDATE users 
SET mfa_enabled = TRUE 
WHERE email = 'user@example.com';
```

### Disable MFA for a User
```sql
UPDATE users 
SET mfa_enabled = FALSE 
WHERE email = 'user@example.com';
```

---

## Testing

### Test Scenario 1: MFA Disabled (Default)
1. Login with valid credentials
2. **Expected:** JWT token issued immediately
3. **Result:** Normal login flow (no OTP required)

### Test Scenario 2: MFA Enabled
1. Enable MFA for test user:
   ```sql
   UPDATE users SET mfa_enabled = TRUE WHERE email = 'admin@dms.com';
   ```
2. Login with valid credentials
3. **Expected:** MfaRequiredResponse with userId and masked email
4. Check console logs for OTP
5. Call `/verify-otp` with userId and OTP
6. **Expected:** JWT token issued after OTP verification

### Test Scenario 3: Invalid OTP
1. Login with MFA-enabled user
2. Call `/verify-otp` with wrong OTP
3. **Expected:** 401 Unauthorized error

### Test Scenario 4: Expired OTP
1. Login with MFA-enabled user
2. Wait 6 minutes
3. Call `/verify-otp` with OTP
4. **Expected:** 401 Unauthorized error (OTP expired)

---

## Console Log Example

When OTP is generated, you'll see:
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

---

## Audit Log Events

New audit log actions:
- `LOGIN_MFA_REQUIRED` - MFA verification required
- `LOGIN_MFA_SUCCESS` - OTP verified successfully
- `OTP_VERIFICATION_FAILED` - Invalid or expired OTP

---

## Security Considerations

### Current Implementation
✅ OTP is one-time use  
✅ OTP expires after 5 minutes  
✅ Failed attempts are logged  
✅ Email is masked in response  
✅ Secure random OTP generation  
✅ MFA is optional (per-user flag)  

### Future Enhancements
- [ ] Email/SMS integration for OTP delivery
- [ ] Rate limiting on OTP verification attempts
- [ ] TOTP (Time-based OTP) support using `mfa_secret`
- [ ] Backup codes for account recovery
- [ ] Remember device functionality
- [ ] Admin UI to enable/disable MFA for users

---

## Backward Compatibility

✅ **Existing login flow is NOT broken**  
- Users with `mfa_enabled = FALSE` (default) continue to use normal login
- No changes required for existing frontend code (unless MFA is enabled)
- JWT issuance remains unchanged for non-MFA users

---

## Database Migration

Run migration:
```bash
# Migration runs automatically on application startup (Flyway)
# Or manually:
mvn flyway:migrate
```

Verify migration:
```sql
SHOW COLUMNS FROM users LIKE 'mfa%';
```

Expected output:
```
+-------------+--------------+------+-----+---------+-------+
| Field       | Type         | Null | Key | Default | Extra |
+-------------+--------------+------+-----+---------+-------+
| mfa_enabled | tinyint(1)   | NO   | MUL | 0       |       |
| mfa_secret  | varchar(100) | YES  |     | NULL    |       |
+-------------+--------------+------+-----+---------+-------+
```

---

## Troubleshooting

### Issue: OTP not generated
**Solution:** Check console logs for OTP output

### Issue: OTP validation fails
**Possible causes:**
1. OTP expired (5 minutes)
2. Wrong OTP entered
3. OTP already used (one-time use)

**Solution:** Request new OTP by logging in again

### Issue: Migration fails
**Solution:** Check if columns already exist:
```sql
SHOW COLUMNS FROM users LIKE 'mfa%';
```

---

## Implementation Summary

| Component | Status | Notes |
|-----------|--------|-------|
| User Entity | ✅ Complete | Added mfaEnabled, mfaSecret fields |
| OtpService | ✅ Complete | 6-digit OTP, 5-min expiry, console logging |
| AuthService | ✅ Complete | Modified login(), added verifyOtp() |
| AuthController | ✅ Complete | Modified /login, added /verify-otp |
| Database Migration | ✅ Complete | V5__Add_MFA_Fields.sql |
| DTOs | ✅ Complete | MfaRequiredResponse, VerifyOtpRequest |
| Testing | ⏳ Pending | Manual testing required |
| Documentation | ✅ Complete | This document |

---

## Next Steps

1. **Restart Backend:**
   ```bash
   cd backend
   mvn clean install
   mvn spring-boot:run
   ```

2. **Test MFA Flow:**
   - Enable MFA for test user
   - Login and verify OTP flow
   - Check console logs for OTP

3. **Frontend Integration (Future):**
   - Add OTP input screen
   - Handle MfaRequiredResponse
   - Call /verify-otp endpoint

---

## Contact
For questions or issues, refer to the implementation files or check audit logs.
