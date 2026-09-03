@echo off
echo ===================================================
echo   Starting AgroMitraX Full-Stack Platform
echo   (FastAPI Backend + React.js Web Frontend)
echo ===================================================

start "AgroMitraX Backend (FastAPI)" cmd /k "cd backend && python main.py"
timeout /t 2 /nobreak >nul
start "AgroMitraX Frontend (Vite)" cmd /k "cd frontend && npm run dev"

echo.
echo AgroMitraX is launching!
echo Backend:  http://127.0.0.1:8000
echo Frontend: http://localhost:5173
echo ===================================================
pause
