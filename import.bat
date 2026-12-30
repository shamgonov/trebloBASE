@echo off
chcp 65001 >nul
title Treblo - import iz Excel
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0import.ps1"
pause
