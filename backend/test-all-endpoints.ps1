# Nigerian Navy Training Management System - Comprehensive API Test Script
# Tests all 27 endpoints and generates a detailed report

Write-Host "Nigerian Navy Training Management System API Tests" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:3000/api/v1"
$testResults = @()

function Test-Endpoint {
    param(
        [string]$Name,
        [string]$Method,
        [string]$Url,
        [hashtable]$Body = $null,
        [string]$Token = $null,
        [string]$Module
    )
    
    $headers = @{
        "Content-Type" = "application/json"
    }
    
    if ($Token) {
        $headers["Authorization"] = "Bearer $Token"
    }
    
    try {
        $params = @{
            Uri = $Url
            Method = $Method
            Headers = $headers
            ErrorAction = "Stop"
        }
        
        if ($Body) {
            $params.Body = ($Body | ConvertTo-Json -Depth 10)
        }
        
        $response = Invoke-RestMethod @params
        
        $script:testResults += [PSCustomObject]@{
            Module = $Module
            Endpoint = $Name
            Method = $Method
            Status = "PASS"
            Message = "Success"
        }
        
        Write-Host "PASS: $Name" -ForegroundColor Green
        return $response
    }
    catch {
        $errorMsg = $_.Exception.Message
        if ($errorMsg -match "401") {
            $status = "AUTH"
            $msg = "Requires authentication"
        }
        elseif ($errorMsg -match "403") {
            $status = "FORBIDDEN"
            $msg = "Insufficient permissions"
        }
        elseif ($errorMsg -match "404") {
            $status = "NOT FOUND"
            $msg = "Resource not found"
        }
        else {
            $status = "FAIL"
            $msg = $errorMsg.Substring(0, [Math]::Min(50, $errorMsg.Length))
        }
        
        $script:testResults += [PSCustomObject]@{
            Module = $Module
            Endpoint = $Name
            Method = $Method
            Status = $status
            Message = $msg
        }
        
        Write-Host "$status : $Name - $msg" -ForegroundColor Yellow
        return $null
    }
}

# ========================================
# MODULE 1: AUTHENTICATION (4 endpoints)
# ========================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MODULE 1: Authentication - 4 endpoints" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# 1. Register Personnel
$registerResponse = Test-Endpoint `
    -Name "POST /auth/register" `
    -Method "POST" `
    -Url "$baseUrl/auth/register" `
    -Body @{
        fullName = "Test User API"
        navyServiceNumber = "NN888888"
        password = "Test1234!"
        confirmPassword = "Test1234!"
        email = "testapi@navy.mil.ng"
        rank = "Petty Officer"
        unitDepartment = "Engineering"
        serviceCategory = "Active Duty"
    } `
    -Module "Authentication"

$personnelToken = $registerResponse.data.accessToken
$refreshToken = $registerResponse.data.refreshToken

# 2. Login
$loginResponse = Test-Endpoint `
    -Name "POST /auth/login" `
    -Method "POST" `
    -Url "$baseUrl/auth/login" `
    -Body @{
        navyServiceNumber = "ADMIN001"
        password = "SuperAdmin2024!SecurePass"
    } `
    -Module "Authentication"

$adminToken = $loginResponse.data.accessToken

# 3. Refresh Token
$refreshResponse = Test-Endpoint `
    -Name "POST /auth/refresh" `
    -Method "POST" `
    -Url "$baseUrl/auth/refresh" `
    -Body @{
        refreshToken = $refreshToken
    } `
    -Module "Authentication"

# 4. Logout
Test-Endpoint `
    -Name "POST /auth/logout" `
    -Method "POST" `
    -Url "$baseUrl/auth/logout" `
    -Token $personnelToken `
    -Module "Authentication"

# ========================================
# MODULE 2: PERSONNEL (4 endpoints)
# ========================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MODULE 2: Personnel - 4 endpoints" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# 5. Get Personnel Dashboard
Test-Endpoint `
    -Name "GET /personnel/me/dashboard" `
    -Method "GET" `
    -Url "$baseUrl/personnel/me/dashboard" `
    -Token $personnelToken `
    -Module "Personnel"

# 6. Get My Courses
Test-Endpoint `
    -Name "GET /personnel/me/courses" `
    -Method "GET" `
    -Url "$baseUrl/personnel/me/courses" `
    -Token $personnelToken `
    -Module "Personnel"

# 7. Get My Certificates
Test-Endpoint `
    -Name "GET /personnel/me/certificates" `
    -Method "GET" `
    -Url "$baseUrl/personnel/me/certificates" `
    -Token $personnelToken `
    -Module "Personnel"

# 8. Get My Profile
Test-Endpoint `
    -Name "GET /personnel/me/profile" `
    -Method "GET" `
    -Url "$baseUrl/personnel/me/profile" `
    -Token $personnelToken `
    -Module "Personnel"

# ========================================
# MODULE 3: ADMIN (13 endpoints)
# ========================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MODULE 3: Admin - 13 endpoints" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# 9. Get Admin Dashboard
$adminDashboard = Test-Endpoint `
    -Name "GET /admin/dashboard" `
    -Method "GET" `
    -Url "$baseUrl/admin/dashboard" `
    -Token $adminToken `
    -Module "Admin"

# 10. Get All Personnel
$allPersonnel = Test-Endpoint `
    -Name "GET /admin/personnel" `
    -Method "GET" `
    -Url "$baseUrl/admin/personnel?page=1&limit=10" `
    -Token $adminToken `
    -Module "Admin"

$personnelId = $allPersonnel.data.items[0].id

# 11. Get Personnel by ID
Test-Endpoint `
    -Name "GET /admin/personnel/:id" `
    -Method "GET" `
    -Url "$baseUrl/admin/personnel/$personnelId" `
    -Token $adminToken `
    -Module "Admin"

# 12. Update Personnel
Test-Endpoint `
    -Name "PATCH /admin/personnel/:id" `
    -Method "PATCH" `
    -Url "$baseUrl/admin/personnel/$personnelId" `
    -Body @{
        rank = "Chief Petty Officer"
    } `
    -Token $adminToken `
    -Module "Admin"

# 13. Get All Moderators
Test-Endpoint `
    -Name "GET /admin/moderators" `
    -Method "GET" `
    -Url "$baseUrl/admin/moderators?page=1&limit=10" `
    -Token $adminToken `
    -Module "Admin"

# 14. Get Moderator by ID (using admin ID as placeholder)
$adminId = $loginResponse.data.user.userId
Test-Endpoint `
    -Name "GET /admin/moderators/:id" `
    -Method "GET" `
    -Url "$baseUrl/admin/moderators/$adminId" `
    -Token $adminToken `
    -Module "Admin"

# 15. Get All Courses
$allCourses = Test-Endpoint `
    -Name "GET /admin/courses" `
    -Method "GET" `
    -Url "$baseUrl/admin/courses?page=1&limit=10" `
    -Token $adminToken `
    -Module "Admin"

# 16. Create Course
$createCourse = Test-Endpoint `
    -Name "POST /admin/courses" `
    -Method "POST" `
    -Url "$baseUrl/admin/courses" `
    -Body @{
        courseCode = "NAV-TEST-001"
        title = "Test Navigation Course"
        description = "API Test Course"
        status = "ACTIVE"
    } `
    -Token $adminToken `
    -Module "Admin"

$courseId = $createCourse.data.id

# 17. Get Course by ID
Test-Endpoint `
    -Name "GET /admin/courses/:id" `
    -Method "GET" `
    -Url "$baseUrl/admin/courses/$courseId" `
    -Token $adminToken `
    -Module "Admin"

# 18. Update Course
Test-Endpoint `
    -Name "PATCH /admin/courses/:id" `
    -Method "PATCH" `
    -Url "$baseUrl/admin/courses/$courseId" `
    -Body @{
        description = "Updated API Test Course Description"
    } `
    -Token $adminToken `
    -Module "Admin"

# 19. Assign Moderator to Course (admin as moderator for testing)
Test-Endpoint `
    -Name "POST /admin/courses/:courseId/moderators" `
    -Method "POST" `
    -Url "$baseUrl/admin/courses/$courseId/moderators" `
    -Body @{
        moderatorId = $adminId
    } `
    -Token $adminToken `
    -Module "Admin"

# 20. Get Course Completions
Test-Endpoint `
    -Name "GET /admin/courses/:courseId/completions" `
    -Method "GET" `
    -Url "$baseUrl/admin/courses/$courseId/completions?page=1&limit=10" `
    -Token $adminToken `
    -Module "Admin"

# 21. Get Audit Logs
Test-Endpoint `
    -Name "GET /admin/audit-logs" `
    -Method "GET" `
    -Url "$baseUrl/admin/audit-logs?page=1&limit=10" `
    -Token $adminToken `
    -Module "Admin"

# ========================================
# MODULE 4: MODERATOR (4 endpoints)
# ========================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MODULE 4: Moderator - 4 endpoints" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Using admin token since admin was assigned as moderator
# 22. Get Moderator Dashboard
Test-Endpoint `
    -Name "GET /moderator/dashboard" `
    -Method "GET" `
    -Url "$baseUrl/moderator/dashboard" `
    -Token $adminToken `
    -Module "Moderator"

# 23. Get Assigned Courses
Test-Endpoint `
    -Name "GET /moderator/courses" `
    -Method "GET" `
    -Url "$baseUrl/moderator/courses" `
    -Token $adminToken `
    -Module "Moderator"

# 24. Get Course Personnel
Test-Endpoint `
    -Name "GET /moderator/courses/:courseId/personnel" `
    -Method "GET" `
    -Url "$baseUrl/moderator/courses/$courseId/personnel" `
    -Token $adminToken `
    -Module "Moderator"

# 25. Search Personnel
Test-Endpoint `
    -Name "GET /personnel/search" `
    -Method "GET" `
    -Url "$baseUrl/personnel/search?q=Test" `
    -Token $adminToken `
    -Module "Moderator"

# ========================================
# MODULE 5: DOCUMENTS (2 endpoints - excluding upload)
# ========================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MODULE 5: Documents - 2 endpoints" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Note: File upload requires multipart/form-data which is complex in PowerShell
# Testing download with non-existent ID to verify endpoint exists
Test-Endpoint `
    -Name "GET /documents/:documentId/download" `
    -Method "GET" `
    -Url "$baseUrl/documents/00000000-0000-0000-0000-000000000000/download" `
    -Token $adminToken `
    -Module "Documents"

Test-Endpoint `
    -Name "DELETE /documents/:documentId" `
    -Method "DELETE" `
    -Url "$baseUrl/documents/00000000-0000-0000-0000-000000000000" `
    -Token $adminToken `
    -Module "Documents"

# 26. Remove Moderator from Course
Test-Endpoint `
    -Name "DELETE /admin/courses/:courseId/moderators/:moderatorId" `
    -Method "DELETE" `
    -Url "$baseUrl/admin/courses/$courseId/moderators/$adminId" `
    -Token $adminToken `
    -Module "Admin"

# ========================================
# GENERATE REPORT
# ========================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "          TEST REPORT                  " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$totalTests = $testResults.Count
$passed = ($testResults | Where-Object { $_.Status -eq "PASS" }).Count
$failed = ($testResults | Where-Object { $_.Status -like "*FAIL*" }).Count
$authIssues = ($testResults | Where-Object { $_.Status -like "*AUTH*" -or $_.Status -like "*FORBIDDEN*" }).Count
$notFound = ($testResults | Where-Object { $_.Status -like "*NOT FOUND*" }).Count

Write-Host "SUMMARY:" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray
Write-Host "Total Endpoints Tested: $totalTests" -ForegroundColor White
Write-Host "Passed: $passed" -ForegroundColor Green
Write-Host "Failed: $failed" -ForegroundColor Red
Write-Host "Auth/Permission Issues: $authIssues" -ForegroundColor Yellow
Write-Host "Not Found: $notFound" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray
Write-Host ""

# Results by Module
Write-Host "RESULTS BY MODULE:" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray
$testResults | Group-Object Module | ForEach-Object {
    $moduleName = $_.Name
    $moduleTests = $_.Group
    $modulePassed = ($moduleTests | Where-Object { $_.Status -eq "PASS" }).Count
    $moduleTotal = $moduleTests.Count
    
    Write-Host ""
    Write-Host "$moduleName - $modulePassed/$moduleTotal passed" -ForegroundColor Cyan
    $moduleTests | ForEach-Object {
        $color = if ($_.Status -eq "PASS") { "Green" } else { "Yellow" }
        Write-Host "   $($_.Status) $($_.Method) $($_.Endpoint)" -ForegroundColor $color
        if ($_.Message -ne "Success") {
            Write-Host "      -> $($_.Message)" -ForegroundColor Gray
        }
    }
}

Write-Host ""
Write-Host "----------------------------------------" -ForegroundColor Gray

# Calculate success rate
$successRate = [math]::Round(($passed / $totalTests) * 100, 1)
Write-Host ""
Write-Host "SUCCESS RATE: $successRate%" -ForegroundColor $(if($successRate -ge 80){"Green"}else{"Yellow"})
Write-Host ""

if ($successRate -ge 80) {
    Write-Host "API is working well! Most endpoints are functional." -ForegroundColor Green
} elseif ($successRate -ge 60) {
    Write-Host "API is partially functional. Some endpoints need attention." -ForegroundColor Yellow
} else {
    Write-Host "API needs significant work. Many endpoints are not responding correctly." -ForegroundColor Red
}

Write-Host ""
