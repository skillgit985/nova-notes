@echo off
setlocal enabledelayedexpansion

echo ==========================================
echo Nova Notes - GitHub Push Helper
echo ==========================================

:: 1. Check if Git is in PATH
where git >nul 2>nul
if %errorlevel% equ 0 (
    set "GIT_CMD=git"
    goto :FoundGit
)

:: 2. Check common installation paths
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

:: 3. Git not found
echo [ERROR] Git was not found on your computer.
echo.
echo Please install Git from: https://git-scm.com/download/win
echo After installing, run this script again.
echo.
pause
exit /b 1

:FoundGit
echo [INFO] Found Git at: "!GIT_CMD!"
echo.

:: 4. Ask for Repo URL
echo Please create a new repository at https://github.com/new
echo and paste the URL here (e.g., https://github.com/username/nova-notes.git).
echo.
set /p REPO_URL="Repository URL: "

if "%REPO_URL%"=="" (
    echo Error: Repository URL cannot be empty.
    pause
    exit /b 1
)

:: 5. Run Git Commands
echo.
echo [1/5] Initializing repository...
"!GIT_CMD!" init

echo [2/5] Adding files...
"!GIT_CMD!" add .

echo [3/5] Committing changes...
"!GIT_CMD!" commit -m "Initial commit for Android build"

echo [4/5] Renaming branch to main...
"!GIT_CMD!" branch -M main

echo [5/5] Adding remote origin...
"!GIT_CMD!" remote remove origin 2>nul
"!GIT_CMD!" remote add origin %REPO_URL%

echo [6/6] Pushing to GitHub...
"!GIT_CMD!" push -u origin main

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Push failed. 
    echo Please make sure you are logged in or have permissions.
    echo You might need to sign in to GitHub in the popup window.
) else (
    echo.
    echo [SUCCESS] Code pushed successfully!
    echo Now go to your GitHub repository -> Actions tab to download the APK.
)

pause
