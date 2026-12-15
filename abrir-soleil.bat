@echo off
title Servidor Local - Soleil
echo Iniciando Soleil em http://localhost:5510 ...
cd /d "%~dp0"
start "" "http://localhost:5510"
node server.js
