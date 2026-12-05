@echo off
cd /d "%~dp0"
where python >nul 2>nul && (python start.py & goto :eof)
where py >nul 2>nul && (py -3 start.py & goto :eof)
echo Python was not found. Using the built-in PowerShell server instead...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1"
