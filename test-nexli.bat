@echo off
cd /d "%~dp0"
call npm test > test-log.txt 2>&1
start "Nexli tests" notepad test-log.txt
