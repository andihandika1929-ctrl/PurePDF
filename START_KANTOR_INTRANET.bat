@echo off
title PurePDF Intranet Kantor (29.1.73.237:3000)
echo ============================================================
echo   PurePDF ENTERPRISE INTERNAL MODE - INTRANET KANTOR
echo ============================================================
echo   Akses dari PC lain di jaringan kantor:
echo     http://29.1.73.237:3000
echo   PIN Akses Kantor: 0418
echo   (Jangan tutup jendela ini selama PurePDF dipakai)
echo ============================================================
echo.

cd /d "%~dp0frontend"

set NEXT_PUBLIC_APP_MODE=internal
set OFFICE_ACCESS_PIN=0418
set HOSTNAME=0.0.0.0
set PORT=3000

if not exist ".next\BUILD_ID" (
  echo [INFO] Folder build .next belum ada. Menjalankan npm run build...
  call npm run build
  if errorlevel 1 (
    echo [ERROR] Build gagal. Pastikan Node.js terpasang dan jalankan build saat ada internet 1x.
    pause
    exit /b 1
  )
)

echo [INFO] Menjalankan PurePDF Intranet di 0.0.0.0:3000 ...
call npx next start -H 0.0.0.0 -p 3000
pause
