@echo off
chcp 65001 >nul
cd /d "%~dp0"
if "%JMETER_HOME%"=="" (set JM=%~dp0..\apache-jmeter-5.6.3\bin\jmeter.bat) else (set JM=%JMETER_HOME%\bin\jmeter.bat)
set REP=-Jjmeter.reportgenerator.overall_granularity=5000 -Jjmeter.reportgenerator.apdex_satisfied_threshold=1000 -Jjmeter.reportgenerator.apdex_tolerated_threshold=3000
if not exist results mkdir results
if exist results\all.done del results\all.done
echo ===== u01: users=1 rampup=1s duration=180s =====
if exist results\u01.jtl del results\u01.jtl
if exist results\u01_html rmdir /s /q results\u01_html
call "%JM%" -n -t vodafone_test.jmx -Jusers=1 -Jrampup=1 -Jduration=180 %REP% -l results\u01.jtl -j results\u01.log -e -o results\u01_html
echo Pause 30 s...
timeout /t 30 /nobreak >nul
echo ===== u10: users=10 rampup=20s duration=180s =====
if exist results\u10.jtl del results\u10.jtl
if exist results\u10_html rmdir /s /q results\u10_html
call "%JM%" -n -t vodafone_test.jmx -Jusers=10 -Jrampup=20 -Jduration=180 %REP% -l results\u10.jtl -j results\u10.log -e -o results\u10_html
echo Pause 30 s...
timeout /t 30 /nobreak >nul
echo ===== u25: users=25 rampup=40s duration=180s =====
if exist results\u25.jtl del results\u25.jtl
if exist results\u25_html rmdir /s /q results\u25_html
call "%JM%" -n -t vodafone_test.jmx -Jusers=25 -Jrampup=40 -Jduration=180 %REP% -l results\u25.jtl -j results\u25.log -e -o results\u25_html
echo Pause 30 s...
timeout /t 30 /nobreak >nul
echo ===== u50: users=50 rampup=60s duration=180s =====
if exist results\u50.jtl del results\u50.jtl
if exist results\u50_html rmdir /s /q results\u50_html
call "%JM%" -n -t vodafone_test.jmx -Jusers=50 -Jrampup=60 -Jduration=180 %REP% -l results\u50.jtl -j results\u50.log -e -o results\u50_html
echo DONE> results\all.done
pause
