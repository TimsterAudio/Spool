@echo off
setlocal

rem Launches Spool in a minimal, chrome-less window (no toolbar, address bar,
rem tabs, or bookmarks) using a Chromium-based browser's "app mode".

set "DIR=%~dp0"
set "INDEX=file:///%DIR:\=/%spool.html"

set "CHROME1=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
set "CHROME2=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
set "CHROME3=%LocalAppData%\Google\Chrome\Application\chrome.exe"
set "EDGE1=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
set "EDGE2=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"

if exist "%CHROME1%" (
  start "" "%CHROME1%" --app="%INDEX%" --window-size=800,800
  goto :eof
)
if exist "%CHROME2%" (
  start "" "%CHROME2%" --app="%INDEX%" --window-size=800,800
  goto :eof
)
if exist "%CHROME3%" (
  start "" "%CHROME3%" --app="%INDEX%" --window-size=800,800
  goto :eof
)
if exist "%EDGE1%" (
  start "" "%EDGE1%" --app="%INDEX%" --window-size=800,800
  goto :eof
)
if exist "%EDGE2%" (
  start "" "%EDGE2%" --app="%INDEX%" --window-size=800,800
  goto :eof
)

echo No Chrome or Edge installation found in the usual locations.
echo Opening in your default browser instead — it will show normal browser controls.
timeout /t 2 >nul
start "" "%INDEX%"
