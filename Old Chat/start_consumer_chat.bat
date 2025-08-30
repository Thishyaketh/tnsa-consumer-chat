@echo off
echo Starting Consumer Chat Application...
echo.

REM Check if backend is running
echo Checking backend connection...
curl -s http://localhost:8000/models >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Backend is not running on http://localhost:8000
    echo Please start the backend first using: python backend/main.py
    echo.
    pause
    exit /b 1
)

echo Backend is running! Starting Consumer Chat...
echo.

REM Install dependencies if needed
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
)

REM Start the development server
echo Starting Consumer Chat on http://localhost:5000
echo.
npm run dev 