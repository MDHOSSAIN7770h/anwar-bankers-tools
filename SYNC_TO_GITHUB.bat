@echo off
title ANWAR AI BANK AI AGENT - Sync Drive E Data to GitHub Pages
color 0b
cd /d "%~dp0"

echo ========================================================================
echo   SYNCING BANKERS TOOLS PORTAL + DRIVE E DATA TO GITHUB PAGES
echo   Live URL: https://mdhossain7770h.github.io/anwar-bankers-tools/
echo ========================================================================
echo.

if not exist "public\data" mkdir "public\data"
if exist "E:\AegisDesk-Data\database\aegisdesk-state.json" (
    copy /Y "E:\AegisDesk-Data\database\aegisdesk-state.json" "public\data\aegisdesk-state.json" >nul
    echo Copied latest Drive E state into public\data\aegisdesk-state.json
)

call npm run build
if errorlevel 1 (
    echo [ERROR] Build failed!
    pause
    exit /b 1
)

git add -A
git diff --cached --quiet
if errorlevel 1 (
    git commit -m "Sync Bankers Tools and Drive E data"
    git push origin main
)

powershell -NoProfile -ExecutionPolicy Bypass -Command "$tmp = Join-Path $env:TEMP ('ghpages_' + [guid]::NewGuid().ToString('N')); Copy-Item 'dist' $tmp -Recurse; '' | Set-Content (Join-Path $tmp '.nojekyll'); git -C $tmp init -b gh-pages; git -C $tmp remote add origin https://github.com/MDHOSSAIN7770h/anwar-bankers-tools.git; git -C $tmp add -A; git -C $tmp commit -m 'Deploy updated Bankers Tools'; git -C $tmp push -u origin gh-pages --force; Remove-Item $tmp -Recurse -Force"

echo.
echo [DONE] Live at: https://mdhossain7770h.github.io/anwar-bankers-tools/
pause
