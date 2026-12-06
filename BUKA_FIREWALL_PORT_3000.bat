@echo off
title Buka Firewall Port 3000 - PurePDF Intranet
echo ============================================================
echo   Membuka Windows Firewall Port 3000 (TCP) untuk PurePDF
echo ============================================================
echo.

netsh advfirewall firewall delete rule name="PurePDF Intranet 3000" >nul 2>&1
netsh advfirewall firewall add rule name="PurePDF Intranet 3000" dir=in action=allow protocol=TCP localport=3000

if errorlevel 1 (
  echo.
  echo [GAGAL] Anda harus klik kanan file ini lalu pilih:
  echo         "Run as administrator"
) else (
  echo.
  echo [BERHASIL] Port 3000 sudah dibuka!
  echo PC lain di jaringan kantor sekarang bisa akses:
  echo   http://29.1.73.237:3000
)
echo.
pause
