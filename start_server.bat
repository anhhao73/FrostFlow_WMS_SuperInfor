@echo off
title FrostFlow WMS Server
cd /d "%~dp0"
echo ============================================
echo   FrostFlow WMS - Dang khoi dong server...
echo   Mo trinh duyet: http://127.0.0.1:8000
echo   Nhan Ctrl + C hoac dong cua so de tat
echo ============================================
python app.py
pause
