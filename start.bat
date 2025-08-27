@echo off
echo Starting Chat Application...

:: Start MongoDB (if not already running)
echo Checking MongoDB...
netstat -an | find "27017" > nul
if errorlevel 1 (
    echo MongoDB is not running. Please start MongoDB first.
    pause
    exit
)

:: Start Backend Server
echo Starting Backend Server...
start cmd /k "cd server && npm install && npm run dev"

:: Wait for backend to start
timeout /t 5

:: Start Frontend Client
echo Starting Frontend Client...
start cmd /k "cd client && npm install && npm start"

echo Application is starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press any key to exit this window...
pause > nul 