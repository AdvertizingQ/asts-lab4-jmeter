@echo off
chcp 65001 >nul
cd /d "%~dp0"
if "%JMETER_HOME%"=="" (set JM=%~dp0..\apache-jmeter-5.6.3\bin\jmeter.bat) else (set JM=%JMETER_HOME%\bin\jmeter.bat)
set REP=-Jjmeter.reportgenerator.overall_granularity=5000 -Jjmeter.reportgenerator.apdex_satisfied_threshold=1000 -Jjmeter.reportgenerator.apdex_tolerated_threshold=3000
if not exist results\failed mkdir results\failed
if exist results\lowlevels.done del results\lowlevels.done
echo ===== u03: users=3 rampup=6s duration=180s =====
if exist results\u03.jtl del results\u03.jtl
if exist results\u03_html rmdir /s /q results\u03_html
call "%JM%" -n -t vodafone_test.jmx -Jtag=u03 -Jusers=3 -Jrampup=6 -Jduration=180 %REP% -l results\u03.jtl -j results\u03.log -e -o results\u03_html
echo Pause 30 s...
timeout /t 30 /nobreak >nul
echo ===== u05: users=5 rampup=10s duration=180s =====
if exist results\u05.jtl del results\u05.jtl
if exist results\u05_html rmdir /s /q results\u05_html
call "%JM%" -n -t vodafone_test.jmx -Jtag=u05 -Jusers=5 -Jrampup=10 -Jduration=180 %REP% -l results\u05.jtl -j results\u05.log -e -o results\u05_html
echo DONE> results\lowlevels.done
pause
