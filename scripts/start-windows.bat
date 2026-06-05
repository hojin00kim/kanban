@echo off
docker compose up --build -d
if errorlevel 1 exit /b %errorlevel%
echo Project Management MVP is starting at http://127.0.0.1:8000
