@echo off
REM Production startup script for Farmfura (Windows)

setlocal enabledelayedexpansion

echo.
echo ======== Farmfura Production Startup ========
echo.

REM Check Node.js version
for /f "tokens=1" %%i in ('node -v') do set NODE_VERSION=%%i
echo Node.js version: %NODE_VERSION%

REM Check environment variables
if "%JWT_SECRET%"=="" (
    echo Error: JWT_SECRET environment variable not set
    exit /b 1
)
if "%ADMIN_PHONE_PEPPER%"=="" (
    echo Error: ADMIN_PHONE_PEPPER environment variable not set
    exit /b 1
)
if "%ADMIN_PHONE_HASH%"=="" (
    echo Error: ADMIN_PHONE_HASH environment variable not set
    exit /b 1
)

echo [OK] Required environment variables are set
echo.

REM Install dependencies
echo Installing dependencies...
call npm install
if errorlevel 1 (
    echo Error: npm install failed
    exit /b 1
)
echo [OK] Dependencies installed
echo.

REM Build frontend
echo Building frontend...
call npm run build
if errorlevel 1 (
    echo Error: Frontend build failed
    exit /b 1
)
echo [OK] Frontend built successfully
echo.

REM Check MongoDB (if configured)
if not "%MONGO_URI%"=="" (
    echo MongoDB configured: %MONGO_URI:~0,50%...
)
echo.

REM Start the application
echo Starting Farmfura server...
call npm start

