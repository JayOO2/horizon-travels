@echo off
cd /d "%~dp0"
echo Starting Travel Platform...
echo Open: http://127.0.0.1:5173/
echo.
npm run dev -- --port 5173 --host 127.0.0.1
pause
