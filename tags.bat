@echo off
chcp 65001 >nul
echo.
echo Konstruktor biblioteki tegov Treblo...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tags.ps1"
pause
