@echo off
echo Starting TNSA Consumer Chat (Next.js)...
echo.
echo Make sure your backend is running on port 8000
echo Backend: python backend/main.py
echo.
echo Installing dependencies...
call npm install
echo.
echo Starting Next.js development server on http://localhost:5000
echo.
call npm run dev
pause