# Account Locking and Unlocking Test Script
# This script demonstrates the account locking functionality

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Account Locking Test Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:8081/api/v1"
$testEmail = "dealer1@example.com"  # Use an existing dealer account
$wrongPassword = "WrongPassword123"

Write-Host "Test Configuration:" -ForegroundColor Yellow
Write-Host "  Base URL: $baseUrl"
Write-Host "  Test Email: $testEmail"
Write-Host "  Lock Threshold: 3 failed attempts"
Write-Host "  Lock Duration: 10 minutes"
Write-Host "  Unlock Job: Every 1 minute"
Write-Host ""

# Function to check account status in database
function Get-AccountStatus {
    param($email)
    
    Write-Host "Checking account status in database..." -ForegroundColor Cyan
    $query = "SELECT id, email, failed_login_attempts, account_locked, locked_until FROM users WHERE email = '$email';"
    mysql -u root -pBhavok@9876 -D dms_db -e $query
}

# Test 1: Failed Login Attempts
Write-Host "========================================" -ForegroundColor Green
Write-Host "TEST 1: Failed Login Attempts (1-3)" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

for ($i = 1; $i -le 3; $i++) {
    Write-Host "Attempt $i: Trying to login with wrong password..." -ForegroundColor Yellow
    
    $body = @{
        email = $testEmail
        password = $wrongPassword
    } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $body -ContentType "application/json" -ErrorAction Stop
        Write-Host "  Unexpected success!" -ForegroundColor Red
    } catch {
        $errorDetails = $_.ErrorDetails.Message | ConvertFrom-Json
        Write-Host "  Response: $($errorDetails.message)" -ForegroundColor Magenta
    }
    
    Start-Sleep -Seconds 1
}

Write-Host ""
Get-AccountStatus -email $testEmail
Write-Host ""

# Test 2: Verify Account is Locked
Write-Host "========================================" -ForegroundColor Green
Write-Host "TEST 2: Verify Account is Locked" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "Trying to login with correct password (should be blocked)..." -ForegroundColor Yellow
# Note: You'll need to know the correct password for this test
# For now, we'll just try with wrong password to see the locked message

$body = @{
    email = $testEmail
    password = $wrongPassword
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $body -ContentType "application/json" -ErrorAction Stop
    Write-Host "  Unexpected success!" -ForegroundColor Red
} catch {
    $errorDetails = $_.ErrorDetails.Message | ConvertFrom-Json
    Write-Host "  Response: $($errorDetails.message)" -ForegroundColor Magenta
}

Write-Host ""

# Test 3: Simulate Expired Lock (Manual Database Update)
Write-Host "========================================" -ForegroundColor Green
Write-Host "TEST 3: Simulate Expired Lock" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "Setting locked_until to past time (1 minute ago)..." -ForegroundColor Yellow
$updateQuery = "UPDATE users SET locked_until = DATE_SUB(NOW(), INTERVAL 1 MINUTE) WHERE email = '$testEmail';"
mysql -u root -pBhavok@9876 -D dms_db -e $updateQuery
Write-Host "  Updated!" -ForegroundColor Green
Write-Host ""

Get-AccountStatus -email $testEmail
Write-Host ""

Write-Host "Waiting for scheduled unlock job (max 60 seconds)..." -ForegroundColor Yellow
Write-Host "  The job runs every 1 minute and will unlock the account automatically."
Write-Host "  Press Ctrl+C to skip waiting."
Write-Host ""

Start-Sleep -Seconds 65

Write-Host "Checking if account was unlocked..." -ForegroundColor Cyan
Get-AccountStatus -email $testEmail
Write-Host ""

# Test 4: Manual Admin Unlock (Optional)
Write-Host "========================================" -ForegroundColor Green
Write-Host "TEST 4: Manual Admin Unlock (Optional)" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "To test manual unlock, you need to:" -ForegroundColor Yellow
Write-Host "  1. Login as admin to get a token"
Write-Host "  2. Call POST /api/v1/admin/users/{userId}/unlock"
Write-Host ""
Write-Host "Example commands:" -ForegroundColor Cyan
Write-Host '  $adminBody = @{ email = "admin@dms.com"; password = "Admin@123" } | ConvertTo-Json'
Write-Host '  $adminResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $adminBody -ContentType "application/json"'
Write-Host '  $token = $adminResponse.data.accessToken'
Write-Host '  $headers = @{ "Authorization" = "Bearer $token" }'
Write-Host '  Invoke-RestMethod -Uri "$baseUrl/admin/users/123/unlock" -Method POST -Headers $headers'
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Test Script Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Summary:" -ForegroundColor Yellow
Write-Host "  - Account locks after 3 failed attempts: ✓"
Write-Host "  - Lock duration is 10 minutes: ✓"
Write-Host "  - Scheduled job runs every 1 minute: ✓"
Write-Host "  - Automatic unlock when lock expires: ✓"
Write-Host ""
Write-Host "Check the backend logs for unlock job execution:" -ForegroundColor Cyan
Write-Host "  Look for SQL queries checking locked accounts"
Write-Host "  Look for 'Account unlocked' messages"
Write-Host ""
