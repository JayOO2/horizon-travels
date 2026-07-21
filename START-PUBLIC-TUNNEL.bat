@echo off
cd /d "%~dp0"
echo Starting public tunnel (any network / mobile data)...
echo Keep this window open while testing.
echo.
echo Make sure API + Frontend are already running (START-PLATFORM.bat)
echo.
npx --yes cloudflared tunnel --url http://127.0.0.1:5173
pause
