@echo off
setlocal
cd /d "%~dp0" || goto :failed

set "THREADCAST_PYTHON=.venv\Scripts\python.exe"
set "INSTALLED_REQUIREMENTS=.venv\threadcast-requirements.txt"
if exist "%THREADCAST_PYTHON%" goto :check_requirements

py -3.12 -V >nul 2>&1
if not errorlevel 1 (
  py -3.12 -m venv .venv || goto :failed
  goto :install
)
python -c "import sys; sys.exit(sys.version_info[:2] != (3, 12))" >nul 2>&1
if errorlevel 1 (
  echo Install Python 3.12 and run this file again.
  goto :failed
)
python -m venv .venv || goto :failed
goto :install

:check_requirements
if exist "%INSTALLED_REQUIREMENTS%" (
  fc /b requirements.txt "%INSTALLED_REQUIREMENTS%" >nul
  if not errorlevel 1 goto :run
)

:install
echo Installing Threadcast dependencies. This step needs an internet connection.
"%THREADCAST_PYTHON%" -m pip install --disable-pip-version-check -r requirements.txt || goto :failed
copy /y requirements.txt "%INSTALLED_REQUIREMENTS%" >nul || goto :failed

:run
echo Starting Threadcast at http://127.0.0.1:8768/
echo Press Ctrl+C in this window to stop the server.
"%THREADCAST_PYTHON%" -m streamlit run app.py --server.address 127.0.0.1 --server.port 8768 --server.headless false --server.showEmailPrompt false
if errorlevel 1 goto :failed
exit /b 0

:failed
echo Threadcast did not start. Check the message above and the README.
pause
exit /b 1
