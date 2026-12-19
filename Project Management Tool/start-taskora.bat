
@echo off
title Taskora - Project Management Tool

cd /d "%~dp0"

echo.
echo ========================================
echo       TASKORA PROJECT MANAGEMENT
echo ========================================
echo.

if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo Dependency installation failed.
        pause
        exit /b 1
    )
)

if not exist ".env" (
    echo ERROR: .env file is missing.
    echo Create .env using .env.example first.
    pause
    exit /b 1
)

echo Starting Taskora server...
echo Website: http://localhost:3000
echo.

start "" cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:3000"

npm start

echo.
echo Taskora server stopped.
pause
