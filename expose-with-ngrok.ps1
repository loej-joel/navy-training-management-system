# Nigerian Navy Training Management System - Expose to Internet with ngrok
# This script uses ngrok to expose both frontend and backend to the internet

Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "  Nigerian Navy Training Management System - Internet Exposure" -ForegroundColor Cyan
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host ""

# Check if ngrok is installed
$ngrokInstalled = Get-Command ngrok -ErrorAction SilentlyContinue

if (-not $ngrokInstalled) {
    Write-Host "❌ ngrok is not installed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install ngrok first:" -ForegroundColor Yellow
    Write-Host "1. Go to https://ngrok.com/download" -ForegroundColor White
    Write-Host "2. Download and install ngrok" -ForegroundColor White
    Write-Host "3. Sign up for a free account at https://dashboard.ngrok.com/signup" -ForegroundColor White
    Write-Host "4. Run: ngrok config add-authtoken YOUR_AUTH_TOKEN" -ForegroundColor White
    Write-Host ""
    Write-Host "Or install via Chocolatey:" -ForegroundColor Yellow
    Write-Host "   choco install ngrok" -ForegroundColor White
    Write-Host ""
    exit 1
}

Write-Host "✓ ngrok is installed" -ForegroundColor Green
Write-Host ""

# Start ngrok for frontend
Write-Host "Starting ngrok tunnel for Frontend (port 5173)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Frontend Tunnel' -ForegroundColor Cyan; ngrok http 5173 --log=stdout"

Start-Sleep -Seconds 2

# Start ngrok for backend
Write-Host "Starting ngrok tunnel for Backend (port 3000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Backend Tunnel' -ForegroundColor Cyan; ngrok http 3000 --log=stdout"

Write-Host ""
Write-Host "=====================================================================" -ForegroundColor Green
Write-Host "  ✓ ngrok tunnels started!" -ForegroundColor Green
Write-Host "=====================================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Two PowerShell windows have opened showing your public URLs" -ForegroundColor Cyan
Write-Host ""
Write-Host "Look for lines like:" -ForegroundColor Yellow
Write-Host "  Forwarding: https://xxxx-xx-xx-xx-xx.ngrok-free.app -> http://localhost:5173" -ForegroundColor White
Write-Host "  Forwarding: https://yyyy-yy-yy-yy-yy.ngrok-free.app -> http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "IMPORTANT: Update your frontend to use the backend ngrok URL!" -ForegroundColor Red
Write-Host ""
Write-Host "Press any key to stop all tunnels..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# Kill all ngrok processes
Get-Process ngrok -ErrorAction SilentlyContinue | Stop-Process -Force
Write-Host "All tunnels stopped." -ForegroundColor Green
