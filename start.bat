@echo off
chcp 65001 >nul
cd /d "%~dp0"
where python >nul 2>nul
if %errorlevel%==0 ( python server.py & goto end )
where py >nul 2>nul
if %errorlevel%==0 ( py server.py & goto end )
where node >nul 2>nul
if %errorlevel%==0 ( node server.js & goto end )
echo Нужен Python или Node.js. Установи Python: https://www.python.org/downloads/
echo (при установке отметь галочку "Add Python to PATH"), затем запусти этот файл снова.
pause
:end
