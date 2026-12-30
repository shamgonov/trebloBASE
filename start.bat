@echo off
cd /d C:\dev\trebloBASE
start "" cmd /c "timeout /t 2 >nul & start http://localhost:8000"
py -m http.server 8000
