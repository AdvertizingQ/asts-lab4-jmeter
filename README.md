# ЛР4. Тестування продуктивності з використанням JMeter

Курс «Автоматизовані системи тестування програмного продукту», варіант 13: https://www.vodafone.ua/

Сценарій відвідувача записано рекордером JMeter 5.6.3 (HTTP(S) Test Script Recorder) у Firefox,
доведено до плану навантажувального тесту і запущено з командного рядка на рівнях
1, 3, 5 і 10 віртуальних користувачів. Перша спроба з 10 і 25 користувачами показала, що
захист сайту (WAF) починає обривати з'єднання з однієї IP-адреси при ~35–67 запитах/с, тому
стабільні рівні — 1, 3 і 5, а 10 і 25 залишено як результат пошуку межі.

Звіт: [`report/Звіт_ЛР4_АСТПП_Михайлунів_ПМ-33.pdf`](report/)

## Вміст

| Шлях | Що це |
|---|---|
| `vodafone_test.jmx` | робочий план тесту: 6 сторінок (Transaction Controller), 357 запитів, think time 2–5 с, кеш, cookies, перевірки відповіді |
| `recording_setup.jmx` | план з шаблону Recording з налаштованим рекордером (до запису) |
| `scripts/build_plan.py` | перетворення сирого запису рекордера на робочий план (фільтр сторонніх доменів, межі сторінок, таймери, перевірки) |
| `scripts/charts.py` | порівняння рівнів навантаження: таблиці, перцентилі, закон Літтла, графіки |
| `run-smoke.bat`, `run-all.bat`, `run-low.bat` | пробний прогін; перша спроба 1/10/25/50 (зупинена на 25); рівні 3 і 5 |
| `record_firefox.bat`, `firefox-profile/user.js` | налаштування окремого профілю Firefox для запису через проксі 127.0.0.1:8888 |
| `results/uNN.jtl`, `uNN.log` | сирі результати прогонів (рядок на кожен запит) і журнали JMeter |
| `results/failed/` | відповіді невдалих запитів (Save Responses to a file) |
| `results/u05_pages_html/` | HTML-звіт рівня 5 з графіками лише по сторінках (series_filter) |
| `results/uNN_html/index.html` | HTML-звіти JMeter для кожного рівня |
| `charts/` | графіки порівняння рівнів і `summary.json` |

Запити до API `content.vodafone.ua` передають заголовок `authorization: Bearer …` — публічний токен CMS, вшитий у JavaScript сайту.
У репозиторії він замінений на властивість `${__P(cms_token,)}`: значення можна взяти в DevTools браузера
(будь-який запит до `content.vodafone.ua/api/…`) і передати ключем `-Jcms_token=…`.

Сирий запис рекордера (`recorded_raw.jmx`) у репозиторій не додано: крім запитів до сайту,
він містить корисне навантаження сторонньої аналітики й моніторингу (Google Analytics, Facebook Pixel,
Sentry Session Replay) з ідентифікаторами сеансу браузера.

## Запуск

```bat
::  JMETER_HOME — папка з розпакованим JMeter 5.6.3
:: GUI — лише для перегляду та налагодження плану
apache-jmeter-5.6.3\bin\jmeter.bat -t vodafone_test.jmx

:: навантаження — лише з консолі
jmeter.bat -n -t vodafone_test.jmx -Jusers=50 -Jrampup=60 -Jduration=180 ^
  -l results\u50.jtl -e -o results\u50_html

:: порівняння рівнів
python scripts\charts.py results charts
```
