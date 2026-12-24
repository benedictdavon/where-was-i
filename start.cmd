@echo off
rem Starts the board in the background (if it isn't running) and opens it in your browser.
rem "start.cmd quiet" only starts it. The button in T3 Code uses that.
rem Set BOARD_PYTHON to choose which pythonw.exe runs it.
set "PY=%BOARD_PYTHON%"
if not defined PY if exist "%USERPROFILE%\miniconda3\pythonw.exe" set "PY=%USERPROFILE%\miniconda3\pythonw.exe"
if not defined PY set "PY=pythonw"
set "QUIET="
if /i "%~1"=="quiet" set "QUIET=--quiet"
start "" /d "%~dp0." "%PY%" -I "%~dp0server.py" %QUIET%
if /i "%~1"=="quiet" exit /b
ping -n 3 127.0.0.1 >nul
start "" http://127.0.0.1:47615
