@echo off
docker compose down --remove-orphans
if errorlevel 1 exit /b %errorlevel%
