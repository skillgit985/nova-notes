@echo off
setlocal enabledelayedexpansion

echo ==========================================
echo Nova Notes - GitHub Push Helper (v2)
echo ==========================================

:: 1. Find Git
where git >nul 2>nul
if %errorlevel% equ 0 (
    set "GIT_CMD=git"
    goto :FoundGit
)
if exist "C:\Program Files\Git\cmd\git.exe" (
    set "GIT_CMD=C:\Program Files\Git\cmd\git.exe"
    goto :FoundGit
)
if exist "C:\Program Files (x86)\Git\cmd\git.exe" (
    set "GIT_CMD=C:\Program Files (x86)\Git\cmd\git.exe"
    goto :FoundGit
)
if exist "%LOCALAPPDATA%\Programs\Git\cmd\git.exe" (
    set "GIT_CMD=%LOCALAPPDATA%\Programs\Git\cmd\git.exe"
    goto :FoundGit
)

echo [ERROR] Git not found. Please install it and restart.
pause
exit /b 1

:FoundGit
echo [INFO] Using Git at: "!GIT_CMD!"
echo.

:: 2. Clear old credentials (just in case)
cmdkey /delete:git:https://github.com >nul 2>&1
"!GIT_CMD!" config --local --unset user.name >nul 2>&1
"!GIT_CMD!" config --local --unset user.email >nul 2>&1

:: 3. Get Info
echo Please enter your details to force a fresh login.
echo.
set /p GITHUB_USER="GitHub Username (e.g., skillgit985): "
set /p REPO_URL="Repository URL (e.g., https://github.com/skillgit985/nova-notes.git): "

:: 4. Construct Auth URL
:: Strip https:// if present
set CLEAN_URL=!REPO_URL:https://=!
:: Remove any existing username@ from the url
set CLEAN_URL=!CLEAN_URL:*@=!
:: Create new URL: https://username@github.com/...
set AUTH_URL=https://!GITHUB_USER!@!CLEAN_URL!

echo.
echo [INFO] Force-pushing as user: !GITHUB_USER!
echo.

:: 5. Run Git Commands
"!GIT_CMD!" init
"!GIT_CMD!" add .
"!GIT_CMD!" commit -m "Force push for Android build"
"!GIT_CMD!" branch -M main
"!GIT_CMD!" remote remove origin 2>nul
"!GIT_CMD!" remote add origin !AUTH_URL!
"!GIT_CMD!" push -u origin main

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Push failed.
    echo.
    echo 1. A popup should have appeared asking for a password/token.
    echo 2. If it asks for a password, use a Personal Access Token (not your password).
    echo 3. If no popup appeared, your computer is aggressively caching 'abdelhamid85'.
) else (
    echo.
    echo [SUCCESS] Code pushed! Go check GitHub Actions.
)

pause
