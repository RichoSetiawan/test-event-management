@echo off
echo ==========================================
echo   Hajj Travel - Start Cloudflare Tunnel
echo ==========================================
echo.

set CLOUDFLARED=%~dp0cloudflared-windows-amd64.exe

if not exist "%CLOUDFLARED%" (
    where cloudflared >nul 2>&1
    if %errorlevel% neq 0 (
        echo [ERROR] cloudflared tidak ditemukan!
        echo.
        echo Download dari:
        echo   https://github.com/cloudflare/cloudflared/releases/latest
        echo.
        echo Pilih file: cloudflared-windows-amd64.exe
        echo Taruh di folder: %~dp0
        echo.
        pause
        exit /b 1
    )
    set CLOUDFLARED=cloudflared
)

echo Mode: Quick Tunnel (tanpa akun Cloudflare)
echo Tunnel akan expose localhost:8080 ke internet.
echo URL publik akan muncul di bawah ini.
echo.
echo Tekan Ctrl+C untuk stop.
echo.
%CLOUDFLARED% tunnel --url http://localhost:8080
