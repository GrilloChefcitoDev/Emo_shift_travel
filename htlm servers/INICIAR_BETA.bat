@echo off
title EMO-SHIFT TRAVEL - BETA DEMO
cd /d "%~dp0"
echo Iniciando servidor local de EMO-SHIFT TRAVEL (BETA DEMO)...
start "" "http://127.0.0.1:4173"
node server_beta.mjs
pause
