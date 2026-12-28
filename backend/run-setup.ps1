Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Navy Training DB Setup" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "You will be prompted for PostgreSQL 'postgres' user password" -ForegroundColor Yellow
Write-Host ""

psql -U postgres -f setup-db.sql

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "SUCCESS! Database created." -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "ERROR: Setup failed. Check errors above." -ForegroundColor Red
}
