@echo off
setlocal
cd /d "%~dp0"

set "NATUREPRINT_PY=%LocalAppData%\Programs\Python\Python310\python.exe"
if not exist "%NATUREPRINT_PY%" set "NATUREPRINT_PY=py -3"

echo Starting NaturePrint at http://127.0.0.1:8000/#learn
start "NaturePrint" http://127.0.0.1:8000/#learn
%NATUREPRINT_PY% -m http.server 8000

endlocal
