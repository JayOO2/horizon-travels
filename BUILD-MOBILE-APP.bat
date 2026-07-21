@echo off
title Horizon Travels — Mobile App
cd /d "%~dp0jetwing-frontend"
if not exist "package.json" (
  echo Frontend folder not found.
  pause
  exit /b 1
)
call build-android.bat
