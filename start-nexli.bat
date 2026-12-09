@echo off
cd /d "%~dp0"
start "Ollama" cmd /k "ollama list & ollama serve"
start "Nexli" cmd /k "npm run dev"
