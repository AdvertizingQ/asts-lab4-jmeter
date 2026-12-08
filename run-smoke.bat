@echo off
chcp 65001 >nul
cd /d "%~dp0"
if "%JMETER_HOME%"=="" (set JM=%~dp0..\apache-jmeter-5.6.3\bin\jmeter.bat) else (set JM=%JMETER_HOME%\bin\jmeter.bat)
set REP=-Jjmeter.reportgenerator.overall_granularity=5000 -Jjmeter.reportgenerator.apdex_satisfied_threshold=1000 -Jjmeter.reportgenerator.apdex_tolerated_threshold=3000
if not exist results mkdir results
echo ===== smoke: users=1 rampup=1s duration=40s =====
if exist results\smoke.jtl del results\smoke.jtl
if exist results\smoke_html rmdir /s /q results\smoke_html
call "%JM%" -n -t vodafone_test.jmx -Jusers=1 -Jrampup=1 -Jduration=40 %REP% -l results\smoke.jtl -j results\smoke.log -e -o results\smoke_html
echo DONE> results\smoke.done
pause
