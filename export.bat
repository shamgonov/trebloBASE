@echo off
chcp 65001 >nul
title Treblo - eksport v Excel
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0export.ps1"
pause
