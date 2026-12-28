Write-Host "Testing common PostgreSQL passwords..." -ForegroundColor Cyan
Write-Host ""

$passwords = @(
    "postgres",
    "admin",
    "root",
    "password",
    "12345",
    "123456",
    "",
    "pgadmin"
)

$found = $false

foreach ($pwd in $passwords) {
    if ($pwd -eq "") {
        Write-Host "Testing: (blank password)" -ForegroundColor Yellow
    } else {
        Write-Host "Testing: $pwd" -ForegroundColor Yellow
    }
    
    $env:PGPASSWORD = $pwd
    $result = psql -U postgres -c "SELECT 'Success!' as result;" 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "======================================" -ForegroundColor Green
        Write-Host "PASSWORD FOUND!" -ForegroundColor Green
        Write-Host "======================================" -ForegroundColor Green
        Write-Host "Your postgres password is: $pwd" -ForegroundColor Green
        Write-Host ""
        $found = $true
        break
    }
}

if (-not $found) {
    Write-Host ""
    Write-Host "======================================" -ForegroundColor Red
    Write-Host "No common password worked" -ForegroundColor Red
    Write-Host "======================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "You will need to reset the password." -ForegroundColor Yellow
    Write-Host "See RESET_POSTGRES_PASSWORD.md for instructions" -ForegroundColor Yellow
}
