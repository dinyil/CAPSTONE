@echo off
title JAX Lighting Industries - HR Analytics DSS
color 0A

echo.
echo  ==============================================
echo   JAX LIGHTING INDUSTRIES
echo   HR Analytics and Decision Support System
echo  ==============================================
echo.

cd /d "%~dp0"

:: Check if port 8080 is already in use
netstat -ano | findstr ":8080 " | findstr "LISTENING" >nul 2>&1
if %errorlevel% == 0 (
    echo  [INFO] Server already running on port 8080.
    echo  [INFO] Opening browser now...
    echo.
    start "" "http://localhost:8080"
    echo  Opened: http://localhost:8080
    echo.
    pause
    goto :end
)

:: Try python
python --version >nul 2>&1
if %errorlevel% == 0 (
    set PYTHON_CMD=python
    goto :startserver
)

:: Try py launcher
py --version >nul 2>&1
if %errorlevel% == 0 (
    set PYTHON_CMD=py
    goto :startserver
)

:: Try python3
python3 --version >nul 2>&1
if %errorlevel% == 0 (
    set PYTHON_CMD=python3
    goto :startserver
)

:: Try Node.js
npx --version >nul 2>&1
if %errorlevel% == 0 (
    goto :nodeserver
)

goto :nopython

:startserver
echo  [OK] Python found.
echo.
echo  Starting server on http://localhost:8080 ...
echo.

:: Open browser after 2 second delay in background
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:8080"

echo  ==============================================
echo   Server is RUNNING: http://localhost:8080
echo   Browser will open in 2 seconds...
echo.
echo   DO NOT CLOSE THIS WINDOW.
echo   Close this window to STOP the server.
echo  ==============================================
echo.

%PYTHON_CMD% -m http.server 8080
goto :end

:nodeserver
echo  [OK] Node.js found.
echo.
echo  Starting server on http://localhost:8080 ...
echo.

start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:8080"

echo  ==============================================
echo   Server is RUNNING: http://localhost:8080
echo   Browser will open in 3 seconds...
echo.
echo   DO NOT CLOSE THIS WINDOW.
echo   Close this window to STOP the server.
echo  ==============================================
echo.

npx -y http-server . -p 8080 --cors --silent
goto :end

:nopython
echo.
echo  ==============================================
echo   ERROR: Cannot start server.
echo.
echo   Install Python (free):
echo   https://www.python.org/downloads/
echo.
echo   IMPORTANT: During install, check the box:
echo   "Add Python to PATH"
echo.
echo   Then double-click START APP.bat again.
echo  ==============================================
echo.
pause

:end
