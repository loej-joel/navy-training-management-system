# Nigerian Navy Training Management System - Expose to Internet with Cloudflare Tunnel
# This script uses Cloudflare Tunnel (cloudflared) to expose both frontend and backend

Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "  Nigerian Navy Training Management System - Cloudflare Tunnel" -ForegroundColor Cyan
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host ""

# Check if cloudflared is installed
$cloudflaredInstalled = Get-Command cloudflared -ErrorAction SilentlyContinue

if (-not $cloudflaredInstalled) {
    Write-Host "❌ cloudflared is not installed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Installing cloudflared..." -ForegroundColor Yellow
    
    # Download cloudflared
    $url = "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe"
    $output = "$env:USERPROFILE\cloudflared.exe"
    
    try {
        Invoke-WebRequest -Uri $url -OutFile $output
        Write-Host "✓ cloudflared downloaded" -ForegroundColor Green
        
        # Add to PATH for this session
        $env:PATH += ";$env:USERPROFILE"
    } catch {
        Write-Host "❌ Failed to download cloudflared" -ForegroundColor Red
        Write-Host "Please download manually from: https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/" -ForegroundColor Yellow
        exit 1
    }
}

Write-Host "✓ cloudflared is ready" -ForegroundColor Green
Write-Host ""

# Start cloudflared for frontend
Write-Host "Starting Cloudflare Tunnel for Frontend (port 5173)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Frontend Tunnel' -ForegroundColor Cyan; cloudflared tunnel --url http://localhost:5173"

Start-Sleep -Seconds 2

# Start cloudflared for backend
Write-Host "Starting Cloudflare Tunnel for Backend (port 3000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Backend Tunnel' -ForegroundColor Cyan; cloudflared tunnel --url http://localhost:3000"

Write-Host ""
Write-Host "=====================================================================" -ForegroundColor Green
Write-Host "  ✓ Cloudflare tunnels started!" -ForegroundColor Green
Write-Host "=====================================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Two PowerShell windows have opened showing your public URLs" -ForegroundColor Cyan
Write-Host ""
Write-Host "Look for lines like:" -ForegroundColor Yellow
Write-Host "  https://xxxx-xxxx-xxxx.trycloudflare.com" -ForegroundColor White
Write-Host ""
Write-Host "IMPORTANT: Update your frontend API URL to use the backend tunnel URL!" -ForegroundColor Red
Write-Host ""
Write-Host "Press any key to stop all tunnels..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# Kill all cloudflared processes
Get-Process cloudflared -ErrorAction SilentlyContinue | Stop-Process -Force
Write-Host "All tunnels stopped." -ForegroundColor Green
