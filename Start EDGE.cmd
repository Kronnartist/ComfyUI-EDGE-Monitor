@echo off
cd /d "%~dp0"
node -e "if(typeof WebSocket!=='function')process.exit(1)" >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 24 LTS or newer from https://nodejs.org/ and reopen this launcher.
  pause
  exit /b 1
)
node server.cjs --open
if errorlevel 1 pause
