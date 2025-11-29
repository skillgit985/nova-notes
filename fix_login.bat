@echo off
echo ==========================================
echo GitHub Login Fixer
echo ==========================================

echo [1/3] Clearing Windows credentials...
cmdkey /delete:git:https://github.com >nul 2>&1
cmdkey /delete:legacygeneric:target=git:https://github.com >nul 2>&1

echo [2/3] Clearing Git configuration...
git config --global --unset user.name
git config --global --unset user.email
git config --global --unset credential.helper
git config --global credential.helper manager

echo [3/3] Done!
echo.
echo Please run 'push_to_github.bat' again.
echo When asked to sign in, use the account: skillgit985
echo.
pause
