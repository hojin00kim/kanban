@echo off
set BASE_URL=%1
if "%BASE_URL%"=="" set BASE_URL=http://127.0.0.1:8000

curl.exe --fail --silent "%BASE_URL%/" >nul
if errorlevel 1 exit /b %errorlevel%

curl.exe --fail --silent "%BASE_URL%/api/example" >nul
if errorlevel 1 exit /b %errorlevel%

echo Smoke test passed for %BASE_URL%
