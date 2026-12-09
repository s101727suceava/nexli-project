@echo off
cd /d "%~dp0"
rem Stop old Nexli node processes that listen on ports 8000 and 5173
for %%P in (8000 5173) do for /f "tokens=5" %%I in ('netstat -ano -p tcp ^| findstr /L ":%%P " ^| findstr /L "0.0.0.0:0"') do tasklist /FI "PID eq %%I" | findstr /I "node.exe" >nul && taskkill /F /PID %%I
timeout /t 2 /nobreak
start "Nexli" cmd /k "npm run dev"
