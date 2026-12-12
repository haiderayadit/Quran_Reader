@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
  echo Python is required. Install Python or open index.html directly.
  pause
  exit /b 1
)
start "" http://localhost:8765/
py -m http.server 8765 --bind 127.0.0.1
pause
