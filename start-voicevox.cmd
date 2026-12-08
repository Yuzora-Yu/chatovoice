@echo off
setlocal
set "VV_DIR=%LOCALAPPDATA%\Programs\Chatovoice\voicevox-engine\windows-cpu"
if not exist "%VV_DIR%\run.exe" set "VV_DIR=%LOCALAPPDATA%\Programs\VOICEVOX\vv-engine"
if not exist "%VV_DIR%\run.exe" set "VV_DIR=%~dp0voicevox-engine\windows-cpu"
if not exist "%VV_DIR%\run.exe" (
  echo VOICEVOX Engine was not found. See README.md for installation.
  pause
  exit /b 1
)
pushd "%VV_DIR%" || exit /b 1
run.exe --host 127.0.0.1 --port 50021 --cors_policy_mode localapps --allow_origin null --disable_mutable_api >nul
set "VV_EXIT=%ERRORLEVEL%"
popd
if not "%VV_EXIT%"=="0" pause
exit /b %VV_EXIT%
