# Nigerian Navy Training Management System - Database Setup Script
# This script creates the PostgreSQL database and user

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Navy Training Management System - Database Setup" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Database configuration
$DB_NAME = "navy_training_db"
$DB_USER = "navy_user"
$DB_PASSWORD = "SecureNavy2024!"

Write-Host "This script will create:" -ForegroundColor Yellow
Write-Host "  - Database: $DB_NAME" -ForegroundColor White
Write-Host "  - User: $DB_USER" -ForegroundColor White
Write-Host "  - Password: $DB_PASSWORD" -ForegroundColor White
Write-Host ""

# Check if PostgreSQL is accessible
Write-Host "Checking PostgreSQL installation..." -ForegroundColor Cyan
try {
    $pgVersion = psql --version
    Write-Host "✓ PostgreSQL found: $pgVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ PostgreSQL not found in PATH" -ForegroundColor Red
    Write-Host "Please install PostgreSQL or add it to your PATH" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Creating database and user..." -ForegroundColor Cyan
Write-Host "You will be prompted for the PostgreSQL 'postgres' user password" -ForegroundColor Yellow
Write-Host ""

# Create SQL commands
$sqlCommands = @"
DROP DATABASE IF EXISTS $DB_NAME;
DROP USER IF EXISTS $DB_USER;
CREATE DATABASE $DB_NAME;
CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;
"@

# Save SQL to temporary file
$tempSqlFile = Join-Path $env:TEMP "navy_setup.sql"
$sqlCommands | Out-File -FilePath $tempSqlFile -Encoding UTF8

try {
    # Execute SQL file
    psql -U postgres -f $tempSqlFile
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "================================================" -ForegroundColor Green
        Write-Host "✓ Database setup completed successfully!" -ForegroundColor Green
        Write-Host "================================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "Next steps:" -ForegroundColor Cyan
        Write-Host "  1. Run migrations:  npm run migration:run" -ForegroundColor White
        Write-Host "  2. Start server:    npm run start:dev" -ForegroundColor White
        Write-Host "  3. Open Swagger:    http://localhost:3000/api/docs" -ForegroundColor White
        Write-Host ""
    } else {
        Write-Host ""
        Write-Host "✗ Database setup failed" -ForegroundColor Red
        Write-Host "Please check the error messages above" -ForegroundColor Red
    }
} catch {
    Write-Host ""
    Write-Host "✗ Error executing SQL commands" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
} finally {
    # Clean up temp file
    if (Test-Path $tempSqlFile) {
        Remove-Item $tempSqlFile
    }
}
