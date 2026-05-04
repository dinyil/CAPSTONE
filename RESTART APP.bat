@echo off
title JAX HR - Restart Server
color 0E

echo.
echo  ==============================================
echo   JAX LIGHTING INDUSTRIES - RESTART SERVER
echo  ==============================================
echo.

cd /d "%~dp0"

:: Kill anything on port 8080
echo  [..] Stopping existing server on port 8080...

for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8080 " ^| findstr "LISTENING" 2^>nul') do (
    echo  [OK] Stopping process PID %%a
    taskkill /f /pid %%a >nul 2>&1
)

timeout /t 2 /nobreak >nul
echo  [OK] Port 8080 freed.
echo.

:: Relaunch START APP
echo  [..] Launching START APP.bat...
echo.
call "%~dp0START APP.bat"
