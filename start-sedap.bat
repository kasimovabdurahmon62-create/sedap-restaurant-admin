@echo off
set "PATH=C:\Program Files\nodejs;%PATH%"
cd /d "%~dp0"

echo Starting Sedap WebSocket Chat Server on port 4001...
start "Sedap WS Server" cmd /k "npm.cmd --prefix services/ws run start"

echo Starting Sedap Next.js Web Server on port 3000...
start "Sedap Web Server" cmd /k "npm.cmd run start"

timeout /t 3 /nobreak >nul
start "" "http://localhost:3000"
