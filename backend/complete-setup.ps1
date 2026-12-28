# Complete Database Setup Script - Run as Administrator
# Right-click PowerShell -> Run as Administrator

Write-Host "======================================" -ForegroundColor Cyan
Write-Host "Navy Training DB - Complete Setup" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Stop PostgreSQL
Write-Host "Step 1: Stopping PostgreSQL..." -ForegroundColor Yellow
Stop-Service postgresql-x64-15
Write-Host "Service stopped." -ForegroundColor Green
Write-Host ""

# Step 2: Backup and modify pg_hba.conf
Write-Host "Step 2: Modifying authentication config..." -ForegroundColor Yellow
$configPath = "C:\Program Files\PostgreSQL\15\data\pg_hba.conf"
$backupPath = "C:\Program Files\PostgreSQL\15\data\pg_hba.conf.backup"

# Create backup
Copy-Item $configPath $backupPath -Force
Write-Host "Config backed up to: $backupPath" -ForegroundColor Green

# Read and modify config
$content = Get-Content $configPath
$modified = $content -replace 'scram-sha-256', 'trust'
$modified | Set-Content $configPath
Write-Host "Authentication temporarily disabled." -ForegroundColor Green
Write-Host ""

# Step 3: Start PostgreSQL
Write-Host "Step 3: Starting PostgreSQL..." -ForegroundColor Yellow
Start-Service postgresql-x64-15
Start-Sleep -Seconds 3
Write-Host "Service started." -ForegroundColor Green
Write-Host ""

# Step 4: Reset password
Write-Host "Step 4: Setting postgres password..." -ForegroundColor Yellow
$result = psql -U postgres -c "ALTER USER postgres WITH PASSWORD 'postgres';" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "Password set to: postgres" -ForegroundColor Green
} else {
    Write-Host "Error setting password!" -ForegroundColor Red
    Write-Host $result
    exit 1
}
Write-Host ""

# Step 5: Create navy database and user
Write-Host "Step 5: Creating database and user..." -ForegroundColor Yellow
psql -U postgres -c "DROP DATABASE IF EXISTS navy_training_db;" 2>&1 | Out-Null
psql -U postgres -c "DROP USER IF EXISTS navy_user;" 2>&1 | Out-Null
psql -U postgres -c "CREATE DATABASE navy_training_db;" 2>&1 | Out-Null
psql -U postgres -c "CREATE USER navy_user WITH PASSWORD 'SecureNavy2024!';" 2>&1 | Out-Null
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE navy_training_db TO navy_user;" 2>&1 | Out-Null
Write-Host "Database 'navy_training_db' created!" -ForegroundColor Green
Write-Host "User 'navy_user' created!" -ForegroundColor Green
Write-Host ""

# Step 6: Restore config
Write-Host "Step 6: Restoring secure authentication..." -ForegroundColor Yellow
Copy-Item $backupPath $configPath -Force
Write-Host "Config restored." -ForegroundColor Green
Write-Host ""

# Step 7: Restart PostgreSQL
Write-Host "Step 7: Restarting PostgreSQL..." -ForegroundColor Yellow
Restart-Service postgresql-x64-15
Start-Sleep -Seconds 3
Write-Host "Service restarted." -ForegroundColor Green
Write-Host ""

# Step 8: Test connection
Write-Host "Step 8: Testing connection..." -ForegroundColor Yellow
$env:PGPASSWORD = 'postgres'
$testResult = psql -U postgres -c "SELECT 'Connection successful!' as status;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "======================================" -ForegroundColor Green
    Write-Host "SUCCESS! Setup Complete!" -ForegroundColor Green
    Write-Host "======================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Database Information:" -ForegroundColor Cyan
    Write-Host "  Database: navy_training_db" -ForegroundColor White
    Write-Host "  Username: navy_user" -ForegroundColor White
    Write-Host "  Password: SecureNavy2024!" -ForegroundColor White
    Write-Host ""
    Write-Host "Postgres Admin:" -ForegroundColor Cyan
    Write-Host "  Username: postgres" -ForegroundColor White
    Write-Host "  Password: postgres" -ForegroundColor White
    Write-Host ""
    Write-Host "Next Steps:" -ForegroundColor Cyan
    Write-Host "  1. cd f:\joel\navy-training-management-system\backend" -ForegroundColor White
    Write-Host "  2. npm run migration:run" -ForegroundColor White
    Write-Host "  3. npm run start:dev" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host "Connection test failed!" -ForegroundColor Red
    Write-Host $testResult
}
