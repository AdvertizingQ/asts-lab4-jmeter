@echo off
set FF="C:\Program Files\Mozilla Firefox\firefox.exe"
if not exist %FF% set FF="%LOCALAPPDATA%\Mozilla Firefox\firefox.exe"
start "" %FF% -no-remote -profile "%~dp0firefox-profile" about:blank
