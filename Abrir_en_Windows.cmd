@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 goto python
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:8765/"
py -3 -m http.server 8765 --bind 127.0.0.1
goto done
:python
where python >nul 2>nul
if errorlevel 1 goto missing
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:8765/"
python -m http.server 8765 --bind 127.0.0.1
goto done
:missing
echo Para ejecutar este acceso instala Python 3, o sirve esta carpeta con Live Server.
:done
pause
