@echo off
REM Double-click this file to open the portfolio as a real local website
REM (YouTube videos only play inside the page when it is opened this way or online).
start "" /min powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0.claude\serve.ps1"
timeout /t 2 /nobreak >nul
start "" http://localhost:5500
