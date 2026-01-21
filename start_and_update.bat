@echo off
title ICONGEN - Local AI Launcher
echo ---------------------------------------------------
echo       ICONGEN - Local-First AI Asset Studio
echo ---------------------------------------------------

:: Check for Git
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Git is not installed or not in PATH.
    echo Please install Git to enable auto-updates.
    pause
    exit /b
)

echo [AUTO-UPDATE] Checking for updates...
git pull
if %errorlevel% neq 0 (
    echo [WARNING] Failed to pull latest updates. Continuing with current version...
) else (
    echo [SUCCESS] App updated successfully.
)

echo [DEPENDENCIES] Checking npm packages...
call npm install
if %errorlevel% neq 0 (
    echo [WARNING] Dependency update failed. App might be unstable.
)

echo [LAUNCH] Starting ICONGEN...
npm run electron:dev

pause
