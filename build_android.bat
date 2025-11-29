@echo off
echo ==========================================
echo Nova Notes - Android Build Script
echo ==========================================

echo [1/5] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Error: Failed to install dependencies. Please check your internet connection and SSL settings.
    pause
    exit /b %errorlevel%
)

echo [2/5] Building web application...
call npm run build
if %errorlevel% neq 0 (
    echo Error: Build failed.
    pause
    exit /b %errorlevel%
)

echo [3/5] Adding Android platform...
if not exist "android" (
    call npx cap add android
) else (
    echo Android platform already exists.
)

echo [4/5] Syncing assets to Android...
call npx cap sync
if %errorlevel% neq 0 (
    echo Error: Failed to sync assets.
    pause
    exit /b %errorlevel%
)

echo [5/5] Opening Android Studio...
call npx cap open android

echo ==========================================
echo Done! You can now build the APK in Android Studio.
echo ==========================================
pause
