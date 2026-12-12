@echo off
cd /d "%~dp0"
node -e "if(+process.versions.node.split('.')[0]<24)process.exit(1)" 2>nul
if errorlevel 1 (
echo Instale Node.js 24 ou superior em https://nodejs.org/
pause
exit /b 1
)
set PORT=4387
set AGRO_DB=
node --env-file-if-exists=.env server.mjs --open
pause
