@echo off
cd /d "%~dp0"
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 24 ? 0 : 1)"
if errorlevel 1 (
 echo Node.js 24 veya ustu gerekiyor.
 pause
 exit /b 1
)
call npm ci --ignore-scripts --no-audit --no-fund || exit /b 1
call npm test || exit /b 1
set HOST=127.0.0.1
set PORT=8787
set ORIGIN=http://127.0.0.1:8787
start "" "%ORIGIN%"
node server.cjs
pause
