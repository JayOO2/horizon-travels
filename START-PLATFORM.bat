@echo off
cd /d "%~dp0"

for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
  set IP=%%a
)
set IP=%IP: =%

echo ============================================
echo  Horizon Travels - Mobile + PC test
echo ============================================
echo.
echo  Phone browser open (same Wi-Fi):
echo.
echo     http://%IP%:5173
echo.
echo  PC browser:
echo     http://127.0.0.1:5173
echo.
echo  Super Admin: superadmin@horizontravels.lk / SuperAdmin@2026
echo  Member:      member@demo.local / member123
echo  Invite:      HORIZON-WORK-2026
echo ============================================
echo.

echo Starting MongoDB API...
start "Horizon API" cmd /k "cd /d %~dp0jetwing-backend && if not exist node_modules npm install && npm run seed && npm run dev"

timeout /t 4 /nobreak >nul

echo Starting Frontend (LAN open for mobile)...
start "Horizon Frontend" cmd /k "cd /d %~dp0jetwing-frontend && npm run dev -- --host 0.0.0.0 --port 5173"

echo.
echo If phone cannot open, allow firewall for port 5173:
echo   netsh advfirewall firewall add rule name="Horizon Vite 5173" dir=in action=allow protocol=TCP localport=5173
echo.
pause
