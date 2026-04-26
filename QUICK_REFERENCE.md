# Quick Reference Guide

## 🚀 Backend Status

**URL**: http://localhost:8081  
**API Docs**: http://localhost:8081/swagger-ui.html  
**Status**: ✅ Running (Terminal 8)

---

## 🔑 Account Locking

### Configuration
- **Lock Threshold**: 3 failed attempts
- **Lock Duration**: 10 minutes
- **Unlock Job**: Every 1 minute
- **ADMIN Exemption**: Yes

### Error Messages
```
"Invalid email or password. Attempts remaining: 2"
"Invalid email or password. Attempts remaining: 1"
"Account locked after 3 failed login attempts. Try again in 10 minutes."
"Account is locked. Try again in X minutes."
```

### Database Check
```powershell
mysql -u root -pBhavok@9876 -D dms_db -e "SELECT id, email, failed_login_attempts, account_locked, locked_until FROM users WHERE account_locked = 1;"
```

### Manual Unlock (Admin)
```powershell
# 1. Login as admin
$body = @{ email = "admin@dms.com"; password = "Admin@123" } | ConvertTo-Json
$response = Invoke-RestMethod -Uri "http://localhost:8081/api/v1/auth/login" -Method POST -Body $body -ContentType "application/json"
$token = $response.data.accessToken

# 2. Unlock user
$headers = @{ "Authorization" = "Bearer $token" }
Invoke-RestMethod -Uri "http://localhost:8081/api/v1/admin/users/123/unlock" -Method POST -Headers $headers
```

---

## 🔒 JWT Blacklist

### Configuration
- **Storage**: SHA-256 hash + full token
- **Cleanup**: Every hour
- **Table**: `blacklisted_tokens`

### Test Logout
```powershell
# 1. Login
$body = @{ email = "admin@dms.com"; password = "Admin@123" } | ConvertTo-Json
$response = Invoke-RestMethod -Uri "http://localhost:8081/api/v1/auth/login" -Method POST -Body $body -ContentType "application/json"
$token = $response.data.accessToken

# 2. Logout (blacklist token)
$headers = @{ "Authorization" = "Bearer $token" }
Invoke-RestMethod -Uri "http://localhost:8081/api/v1/auth/logout" -Method POST -Headers $headers

# 3. Try to use token (should fail with 401)
Invoke-RestMethod -Uri "http://localhost:8081/api/v1/dashboard/admin" -Method GET -Headers $headers
```

### Database Check
```powershell
mysql -u root -pBhavok@9876 -D dms_db -e "SELECT COUNT(*) as count FROM blacklisted_tokens;"
mysql -u root -pBhavok@9876 -D dms_db -e "SELECT id, user_id, blacklisted_at, reason, LEFT(token_hash, 20) as hash FROM blacklisted_tokens ORDER BY id DESC LIMIT 5;"
```

---

## 📊 Monitoring

### Check Scheduled Jobs
```powershell
# View backend logs
# Look for:
# - "Account unlocked for user: X"
# - SQL queries for locked accounts
# - Token cleanup messages
```

### Check Locked Accounts
```sql
-- Count locked accounts
SELECT COUNT(*) FROM users WHERE account_locked = 1;

-- List locked accounts
SELECT id, email, failed_login_attempts, locked_until 
FROM users 
WHERE account_locked = 1;

-- Accounts ready to unlock
SELECT id, email, locked_until 
FROM users 
WHERE account_locked = 1 AND locked_until < NOW();
```

### Check Blacklisted Tokens
```sql
-- Count blacklisted tokens
SELECT COUNT(*) FROM blacklisted_tokens;

-- Recent blacklisted tokens
SELECT user_id, blacklisted_at, reason 
FROM blacklisted_tokens 
ORDER BY blacklisted_at DESC 
LIMIT 10;

-- Expired tokens (ready for cleanup)
SELECT COUNT(*) 
FROM blacklisted_tokens 
WHERE expiration_date < NOW();
```

---

## 🧪 Quick Tests

### Test Account Locking
```powershell
# Run the test script
.\TEST_ACCOUNT_LOCKING.ps1
```

### Test JWT Blacklist
```powershell
# 1. Login
$body = @{ email = "dealer1@example.com"; password = "Dealer@123" } | ConvertTo-Json
$response = Invoke-RestMethod -Uri "http://localhost:8081/api/v1/auth/login" -Method POST -Body $body -ContentType "application/json"
$token = $response.data.accessToken

# 2. Use token (should work)
$headers = @{ "Authorization" = "Bearer $token" }
$data = Invoke-RestMethod -Uri "http://localhost:8081/api/v1/dealer/inventory" -Method GET -Headers $headers
Write-Output "Success: Got $($data.data.length) items"

# 3. Logout
Invoke-RestMethod -Uri "http://localhost:8081/api/v1/auth/logout" -Method POST -Headers $headers

# 4. Try to use token again (should fail)
try {
    Invoke-RestMethod -Uri "http://localhost:8081/api/v1/dealer/inventory" -Method GET -Headers $headers
} catch {
    Write-Output "Expected: Token is blacklisted - 401 Unauthorized"
}
```

---

## 🔧 Troubleshooting

### Backend Not Running
```powershell
# Check if port is in use
netstat -ano | findstr :8081

# Kill process if needed
taskkill /PID <PID> /F

# Start backend
cd backend
$mvn = 'C:\Users\vansh\.m2\wrapper\dists\apache-maven-3.9.12-bin\5nmfsn99br87k5d4ajlekdq10k\apache-maven-3.9.12\bin\mvn.cmd'
& $mvn spring-boot:run
```

### Scheduled Jobs Not Running
Check backend logs for:
- `@Scheduled` annotation errors
- Database connection issues
- Transaction errors

### Database Connection Issues
```powershell
# Test MySQL connection
mysql -u root -pBhavok@9876 -D dms_db -e "SELECT 1;"

# Check if tables exist
mysql -u root -pBhavok@9876 -D dms_db -e "SHOW TABLES;"
```

---

## 📚 Documentation

- **JWT Blacklist**: `JWT_BLACKLIST_IMPLEMENTATION.md`
- **Account Locking**: `ACCOUNT_LOCKING_IMPLEMENTATION.md`
- **Summary**: `IMPLEMENTATION_SUMMARY.md`
- **Project Analysis**: `PROJECT_ANALYSIS.md`

---

## 🎯 Common Tasks

### Unlock All Accounts (Emergency)
```sql
UPDATE users 
SET account_locked = 0, 
    locked_until = NULL, 
    failed_login_attempts = 0 
WHERE account_locked = 1;
```

### Clear All Blacklisted Tokens
```sql
DELETE FROM blacklisted_tokens;
```

### Reset Failed Attempts for User
```sql
UPDATE users 
SET failed_login_attempts = 0 
WHERE email = 'user@example.com';
```

### Check User Status
```sql
SELECT 
    id, 
    email, 
    role, 
    is_active, 
    failed_login_attempts, 
    account_locked, 
    locked_until,
    last_login
FROM users 
WHERE email = 'user@example.com';
```

---

## 🔗 Useful Endpoints

### Authentication
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/logout` - Logout
- `POST /api/v1/auth/register` - Register
- `POST /api/v1/auth/refresh` - Refresh token

### Admin
- `POST /api/v1/admin/users/{id}/unlock` - Unlock account
- `POST /api/v1/admin/users/{id}/reset-attempts` - Reset attempts
- `PATCH /api/v1/admin/users/{id}/expiry` - Set expiry

---

**Last Updated**: April 27, 2026  
**Backend Port**: 8081  
**Database**: MySQL (dms_db)
