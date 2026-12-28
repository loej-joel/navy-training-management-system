# Nigerian Navy Training Management System - Expose to Internet with Localtunnel
# This script uses localtunnel (lt) to expose both frontend and backend

Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "  Nigerian Navy Training Management System - Localtunnel" -ForegroundColor Cyan
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host ""

# Check if localtunnel is installed
$ltInstalled = Get-Command lt -ErrorAction SilentlyContinue

if (-not $ltInstalled) {
    Write-Host "Installing localtunnel..." -ForegroundColor Yellow
    npm install -g localtunnel
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install localtunnel" -ForegroundColor Red
        Write-Host "Please run: npm install -g localtunnel" -ForegroundColor Yellow
        exit 1
    }
}

Write-Host "✓ localtunnel is ready" -ForegroundColor Green
Write-Host ""

# Start localtunnel for frontend
Write-Host "Starting tunnel for Frontend (port 5173)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Frontend Tunnel' -ForegroundColor Cyan; lt --port 5173 --subdomain navy-frontend-$([guid]::NewGuid().ToString().Substring(0,8))"

Start-Sleep -Seconds 2

# Start localtunnel for backend
Write-Host "Starting tunnel for Backend (port 3000)..." -ForegroundColor Yellow  
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Backend Tunnel' -ForegroundColor Cyan; lt --port 3000 --subdomain navy-backend-$([guid]::NewGuid().ToString().Substring(0,8))"

Write-Host ""
Write-Host "=====================================================================" -ForegroundColor Green
Write-Host "  ✓ Localtunnel tunnels started!" -ForegroundColor Green
Write-Host "=====================================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Two PowerShell windows have opened showing your public URLs" -ForegroundColor Cyan
Write-Host ""
Write-Host "Look for lines like:" -ForegroundColor Yellow
Write-Host "  your url is: https://navy-frontend-xxxx.loca.lt" -ForegroundColor White
Write-Host "  your url is: https://navy-backend-xxxx.loca.lt" -ForegroundColor White
Write-Host ""
Write-Host "IMPORTANT: Update your frontend API URL to use the backend tunnel URL!" -ForegroundColor Red
Write-Host ""
Write-Host "Press any key to stop all tunnels..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# Kill all node processes running localtunnel
Get-Process node -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*localtunnel*" } | Stop-Process -Force
Write-Host "All tunnels stopped." -ForegroundColor Green
