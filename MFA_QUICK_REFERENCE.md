# MFA Quick Reference

## Enable/Disable MFA

### Enable MFA for a user
```sql
UPDATE users SET mfa_enabled = TRUE WHERE email = 'user@example.com';
```

### Disable MFA for a user
```sql
UPDATE users SET mfa_enabled = FALSE WHERE email = 'user@example.com';
```

### Check MFA status
```sql
SELECT id, email, mfa_enabled FROM users WHERE email = 'user@example.com';
```

---

## API Endpoints

### 1. Login
**POST** `/api/v1/auth/login`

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
  "data": {
    "accessToken": "...",
    "user": { ... }
  }
}
```

**Response (MFA Enabled):**
```json
{
  "success": true,
  "data": {
    "mfaRequired": true,
    "userId": 123,
    "email": "us***@example.com",
    "expiresInSeconds": 300
  }
}
```

### 2. Verify OTP
**POST** `/api/v1/auth/verify-otp`

**Request:**
```json
{
  "userId": 123,
  "otp": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "...",
    "user": { ... }
  }
}
```

---

## OTP Details

- **Length:** 6 digits
- **Expiry:** 5 minutes
- **Usage:** One-time use (deleted after validation)
- **Delivery:** Console logs (for now)

---

## Console Log Format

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

## Audit Log Actions

- `LOGIN_MFA_REQUIRED` - MFA verification required
- `LOGIN_MFA_SUCCESS` - OTP verified successfully
- `OTP_VERIFICATION_FAILED` - Invalid or expired OTP

---

## Error Messages

| Error | Reason |
|-------|--------|
| "Invalid or expired OTP" | Wrong OTP, expired, or already used |
| "Account is inactive" | User account is disabled |
| "User not found" | Invalid userId |

---

## Testing Commands

```bash
# Enable MFA
mysql -u root -pBhavok@9876 dms_db -e "UPDATE users SET mfa_enabled = TRUE WHERE email = 'admin@dms.com';"

# Login
curl -X POST http://localhost:8081/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@dms.com","password":"Admin@123"}'

# Verify OTP
curl -X POST http://localhost:8081/api/v1/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"userId":1,"otp":"123456"}'

# Disable MFA
mysql -u root -pBhavok@9876 dms_db -e "UPDATE users SET mfa_enabled = FALSE WHERE email = 'admin@dms.com';"
```

---

## Files Modified

| File | Change |
|------|--------|
| `User.java` | Added `mfaEnabled`, `mfaSecret` |
| `AuthService.java` | Modified `login()`, added `verifyOtp()` |
| `AuthController.java` | Modified `/login`, added `/verify-otp` |
| `OtpService.java` | NEW - OTP generation/validation |
| `MfaRequiredResponse.java` | NEW - MFA response DTO |
| `VerifyOtpRequest.java` | NEW - OTP verification request |
| `V5__Add_MFA_Fields.sql` | NEW - Database migration |

---

## Implementation Status

✅ User entity updated  
✅ OTP service created  
✅ Auth service modified  
✅ Auth controller updated  
✅ Database migration created  
✅ DTOs created  
✅ Compilation successful  
⏳ Testing pending  

---

## Next Steps

1. Start backend: `mvn spring-boot:run`
2. Enable MFA for test user
3. Test login flow
4. Verify OTP in console
5. Test OTP verification
6. Check audit logs
