@echo off
setlocal
cd /d "%~dp0"
title Invoice BAS - Localhost

echo ==========================================
echo   INVOICE BAS - PT. BANGUNAN ABID SEJAHTERA
echo ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js belum terpasang.
  echo Silakan install Node.js versi 20.9 atau lebih baru dari:
  echo https://nodejs.org/
  echo Setelah install, tutup jendela ini lalu klik file ini lagi.
  pause
  exit /b 1
)

for /f "tokens=1 delims=v" %%v in ('node -v') do set NODEVER=%%v
echo Node.js terdeteksi: %NODEVER%
echo.

if not exist ".env.local" (
  echo Membuat konfigurasi koneksi Supabase lokal...
  (
    echo NEXT_PUBLIC_SUPABASE_URL=https://dvplezzcsolohjbquadp.supabase.co
    echo NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_usWSvdNdTo5ntnVoBB1BaA_MG_YiJGl
    echo NEXT_PUBLIC_SITE_URL=http://localhost:3000
  ) > ".env.local"
)

if not exist "node_modules" (
  echo Menginstall komponen aplikasi. Proses pertama mungkin beberapa menit...
  call npm install
  if errorlevel 1 (
    echo.
    echo Instalasi gagal. Periksa koneksi internet dan coba lagi.
    pause
    exit /b 1
  )
)

echo.
echo Menjalankan Invoice BAS...
echo Buka browser di http://localhost:3000
echo Jangan tutup jendela ini selama website digunakan.
echo.
call npm run dev -- --hostname 0.0.0.0
pause
