@echo off
echo Starting Customer Management System...
echo.

echo Installing dependencies...
call npm run install-all

echo.
echo Initializing database...
call npm run db:init

echo.
echo Starting the application...
call npm start

pause
