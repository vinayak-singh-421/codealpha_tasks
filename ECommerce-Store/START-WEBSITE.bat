
@echo off
title E-Commerce Website

cd /d "%~dp0"

echo Starting E-Commerce Website...
echo.

if not exist "node_modules" (
    echo Installing dependencies...
    call npm.cmd install
)

start "" http://localhost:3000

call npm.cmd run dev

pause
