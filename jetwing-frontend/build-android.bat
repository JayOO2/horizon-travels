@echo off
cd /d "%~dp0"
echo ============================================
echo  Horizon Travels — Android app build
echo ============================================
echo.
echo Choose mode:
echo   1 = Local phone test (same Wi-Fi, API %COMPUTERNAME% LAN)
echo   2 = Store / production build (uses .env.production HTTPS)
echo.
set /p MODE="Enter 1 or 2: "

if "%MODE%"=="1" (
  echo.
  echo Building LOCAL native app (LAN API)...
  call npm run app:build:local
) else (
  echo.
  echo Building PRODUCTION app for Play Store...
  call npm run app:build
)

if errorlevel 1 (
  echo.
  echo BUILD FAILED
  pause
  exit /b 1
)

echo.
echo Opening Android Studio (install it if this fails)...
echo Next steps in Android Studio:
echo   - Wait for Gradle sync
echo   - Connect phone USB + enable Developer options / USB debugging
echo   - Run app (green play button)
echo   - Play Store: Build -^> Generate Signed Bundle / APK -^> Android App Bundle
echo.
call npx cap open android
pause
