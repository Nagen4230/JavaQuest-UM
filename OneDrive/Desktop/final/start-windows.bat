@echo off
title JavaQuest UM - Full-Stack Launcher
echo ==========================================
echo   Starting JavaQuest UM Backend & Frontend
echo ==========================================

if not exist "%~dp0java_learning_backend\src" (
    echo [ERROR] Folder "java_learning_backend\src" not found next to start-windows.bat!
    pause
    exit /b 1
)

if not exist "%~dp0Frontend" (
    echo [ERROR] Folder "Frontend" not found next to start-windows.bat!
    pause
    exit /b 1
)

cd /d "%~dp0java_learning_backend"
if not exist "out" mkdir out
javac -d out src\*.java
if %errorlevel% neq 0 (
    echo [ERROR] Java compilation failed! Check errors above.
    pause
    exit /b 1
)
start "JavaQuest Backend (Port 8080)" cmd /k "java -cp out ApiServer"

cd /d "%~dp0Frontend"
start "JavaQuest Frontend (Port 8085)" cmd /k "jwebserver -p 8085"

timeout /t 2 >nul
start http://127.0.0.1:8085/
echo Both servers launched!
pause