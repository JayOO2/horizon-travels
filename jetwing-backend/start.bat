@echo off
cd /d "%~dp0"
echo Installing backend deps if needed...
if not exist node_modules call npm install
echo Seeding MongoDB (safe to re-run)...
call npm run seed
echo Starting API on http://127.0.0.1:5000
call npm run dev
