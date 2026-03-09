@echo off
echo.
echo ==========================================
echo   LeaveFlow - Quick Setup
echo ==========================================
echo.

REM Backend
echo [1/4] Installing backend dependencies...
cd backend
npm install
if not exist .env (
    copy .env.example .env
    echo.
    echo *** ACTION REQUIRED ***
    echo Open backend\.env and paste your MongoDB Atlas URI
    echo Then run this script again.
    echo.
    pause
    exit
)
echo Backend ready.

REM Frontend
echo.
echo [2/4] Installing frontend dependencies...
cd ..\frontend
npm install
if not exist .env (
    copy .env.example .env
)
echo Frontend ready.

echo.
echo ==========================================
echo   Starting LeaveFlow...
echo ==========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Press Ctrl+C in each window to stop.
echo.

REM Open two terminals
start cmd /k "cd /d %~dp0backend && npm run dev"
timeout /t 2
start cmd /k "cd /d %~dp0frontend && npm run dev"
