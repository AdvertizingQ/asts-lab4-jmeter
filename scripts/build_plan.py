# Перетворює сирий запис рекордера (recorded_raw.jmx) на робочий план навантажувального тесту
import re, sys, copy, xml.etree.ElementTree as ET
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
def ok(m):
    v = m.group(1); n = int(v[1:], 16) if v[0] in 'xX' else int(v)
    return m.group(0) if n in (9, 10, 13) or n >= 32 else ''
s = re.sub(r'&#(x?[0-9a-fA-F]+);', ok, s)
root = ET.fromstring(s)

def props(e): return {c.get('name'): (c.text or '') for c in e if c.tag in ('stringProp', 'boolProp', 'intProp')}
def pairs(ht):
    k = list(ht); i = 0; out = []
    while i < len(k):
        e = k[i]; h = k[i+1] if i+1 < len(k) and k[i+1].tag == 'hashTree' else None
        out.append((e, h)); i += 2 if h is not None else 1
    return out

# 1. зібрати всі записані запити в порядку запису
samplers = []
def collect(ht):
    for e, h in pairs(ht):
        if e.tag == 'HTTPSamplerProxy': samplers.append((e, h))
        elif h is not None: collect(h)
collect(root[0])

KEEP_HOSTS = {'', 'www.vodafone.ua', 'content.vodafone.ua'}
DROP_PATHS = ('/sentry/', '/owox/', '/ambannerslider/analytic', 'ipchecker')
kept, dropped = [], {}
for e, h in samplers:
    p = props(e); host = p.get('HTTPSampler.domain', ''); path = p.get('HTTPSampler.path', '')
    reason = None
    if p.get('HTTPSampler.protocol', '') == 'http': reason = 'http:// (обрив з’єднання)'
    elif host not in KEEP_HOSTS: reason = host
    elif any(x in path for x in DROP_PATHS): reason = 'аналітика/моніторинг ' + next(x for x in DROP_PATHS if x in path)
    if reason: dropped[reason] = dropped.get(reason, 0) + 1
    else: kept.append((e, h))

# 2. межі сторінок
PAGES = [('01 Головна', lambda m, p: m == 'GET' and p == '/'),
         ('02 Тарифи', lambda m, p: m == 'OPTIONS' and p.startswith('/api/tariffs-page')),
         ('03 Інтернет для дому', lambda m, p: m == 'OPTIONS' and p.startswith('/api/home-internet-page')),
         ('04 Послуги', lambda m, p: p == '/chunk-DEz_-inT.js'),
         ('05 Підтримка', lambda m, p: p == '/chunk-DNAggACe.js'),
         ('06 Інтернет-магазин', lambda m, p: m == 'GET' and p == '/shop/')]
groups = [[] for _ in PAGES]; gi = -1
for e, h in kept:
    p = props(e); m = p.get('HTTPSampler.method'); path = p.get('HTTPSampler.path', '')
    if gi + 1 < len(PAGES) and PAGES[gi+1][1](m, path): gi += 1
    if gi < 0: continue
    groups[gi].append((e, h))

# 3. підчистити запити: назви, Accept-Encoding
for gi_, g in enumerate(groups):
    for j, (e, h) in enumerate(g):
        p = props(e); host = p.get('HTTPSampler.domain', '') or 'www'
        path = p.get('HTTPSampler.path', '').split('?')[0]
        short = path if len(path) <= 70 else path[:40] + '…' + path[-25:]
        e.set('testname', f"{gi_+1:02d}.{j+1:03d} {p.get('HTTPSampler.method')} {'content' if host.startswith('content') else 'www'}{short}")
        for hp in (h if h is not None else []):
            if hp.tag == 'HeaderManager':
                for ep in hp.iter('elementProp'):
                    n = ep.find("stringProp[@name='Header.name']")
                    if n is not None and n.text.lower() == 'accept-encoding':
                        ep.find("stringProp[@name='Header.value']").text = 'gzip, deflate'

def sub(parent, tag, name, text=None, **attr):
    el = ET.SubElement(parent, tag, name=name, **attr)
    if text is not None: el.text = str(text)
    return el
def ht(): return ET.Element('hashTree')

# 4. новий план
plan = ET.Element('jmeterTestPlan', version='1.2', properties='5.0', jmeter='5.6.3')
top = ET.SubElement(plan, 'hashTree')
tp = ET.SubElement(top, 'TestPlan', guiclass='TestPlanGui', testclass='TestPlan', testname='ЛР4 vodafone.ua')
sub(tp, 'stringProp', 'TestPlan.comments', 'Варіант 13: https://www.vodafone.ua/. Сценарій записано рекордером JMeter у Firefox і доведено до плану навантажувального тесту.')
sub(tp, 'boolProp', 'TestPlan.functional_mode', 'false')
sub(tp, 'boolProp', 'TestPlan.serialize_threadgroups', 'false')
udv = ET.SubElement(tp, 'elementProp', name='TestPlan.user_defined_variables', elementType='Arguments', guiclass='ArgumentsPanel', testclass='Arguments', testname='User Defined Variables')
coll = sub(udv, 'collectionProp', 'Arguments.arguments')
for k, v in (('host', 'www.vodafone.ua'), ('scheme', 'https')):
    a = ET.SubElement(coll, 'elementProp', name=k, elementType='Argument')
    sub(a, 'stringProp', 'Argument.name', k); sub(a, 'stringProp', 'Argument.value', v); sub(a, 'stringProp', 'Argument.metadata', '=')
tph = ET.SubElement(top, 'hashTree')

d = ET.SubElement(tph, 'ConfigTestElement', guiclass='HttpDefaultsGui', testclass='ConfigTestElement', testname='HTTP Request Defaults')
da = ET.SubElement(d, 'elementProp', name='HTTPsampler.Arguments', elementType='Arguments', guiclass='HTTPArgumentsPanel', testclass='Arguments', testname='User Defined Variables')
sub(da, 'collectionProp', 'Arguments.arguments')
for k, v in (('HTTPSampler.domain', '${host}'), ('HTTPSampler.protocol', '${scheme}'), ('HTTPSampler.implementation', 'HttpClient4'),
             ('HTTPSampler.connect_timeout', '10000'), ('HTTPSampler.response_timeout', '30000'), ('HTTPSampler.contentEncoding', 'UTF-8')):
    sub(d, 'stringProp', k, v)
tph.append(ht())

ck = ET.SubElement(tph, 'CookieManager', guiclass='CookiePanel', testclass='CookieManager', testname='HTTP Cookie Manager')
sub(ck, 'collectionProp', 'CookieManager.cookies'); sub(ck, 'boolProp', 'CookieManager.clearEachIteration', 'false'); sub(ck, 'boolProp', 'CookieManager.controlledByThreadGroup', 'false')
tph.append(ht())
cm = ET.SubElement(tph, 'CacheManager', guiclass='CacheManagerGui', testclass='CacheManager', testname='HTTP Cache Manager')
sub(cm, 'boolProp', 'clearEachIteration', 'false'); sub(cm, 'boolProp', 'useExpires', 'true'); sub(cm, 'boolProp', 'CacheManager.controlledByThread', 'false')
sub(cm, 'intProp', 'maxSize', '5000')
tph.append(ht())

tg = ET.SubElement(tph, 'ThreadGroup', guiclass='ThreadGroupGui', testclass='ThreadGroup', testname='Відвідувачі vodafone.ua')
sub(tg, 'stringProp', 'ThreadGroup.on_sample_error', 'continue')
lc = ET.SubElement(tg, 'elementProp', name='ThreadGroup.main_controller', elementType='LoopController', guiclass='LoopControlPanel', testclass='LoopController', testname='Loop Controller')
sub(lc, 'intProp', 'LoopController.loops', '-1'); sub(lc, 'boolProp', 'LoopController.continue_forever', 'false')
sub(tg, 'stringProp', 'ThreadGroup.num_threads', '${__P(users,1)}')
sub(tg, 'stringProp', 'ThreadGroup.ramp_time', '${__P(rampup,1)}')
sub(tg, 'boolProp', 'ThreadGroup.scheduler', 'true')
sub(tg, 'stringProp', 'ThreadGroup.duration', '${__P(duration,60)}')
sub(tg, 'stringProp', 'ThreadGroup.delay', '')
sub(tg, 'boolProp', 'ThreadGroup.same_user_on_next_iteration', 'true')
tgh = ET.SubElement(tph, 'hashTree')

for gi_, g in enumerate(groups):
    tc = ET.SubElement(tgh, 'TransactionController', guiclass='TransactionControllerGui', testclass='TransactionController', testname=PAGES[gi_][0])
    sub(tc, 'boolProp', 'TransactionController.includeTimers', 'false')
    sub(tc, 'boolProp', 'TransactionController.parent', 'false')
    tch = ET.SubElement(tgh, 'hashTree')
    for j, (e, h) in enumerate(g):
        tch.append(e)
        hh = h if h is not None else ht()
        if j == 0:
            tm = ET.SubElement(hh, 'UniformRandomTimer', guiclass='UniformRandomTimerGui', testclass='UniformRandomTimer', testname='Think time 2–5 с')
            sub(tm, 'stringProp', 'ConstantTimer.delay', '2000'); sub(tm, 'stringProp', 'RandomTimer.range', '3000')
            hh.append(ht())
        if gi_ == 0 and j == 0:
            ra = ET.SubElement(hh, 'ResponseAssertion', guiclass='AssertionGui', testclass='ResponseAssertion', testname='Головна містить «Vodafone Україна»')
            c = sub(ra, 'collectionProp', 'Asserion.test_strings'); sub(c, 'stringProp', '0', 'Vodafone Україна')
            sub(ra, 'stringProp', 'Assertion.custom_message', 'На головній немає назви сайту')
            sub(ra, 'stringProp', 'Assertion.test_field', 'Assertion.response_data')
            sub(ra, 'boolProp', 'Assertion.assume_success', 'false'); sub(ra, 'intProp', 'Assertion.test_type', '2')
            hh.append(ht())
        if gi_ == 5 and j == 0:
            ra = ET.SubElement(hh, 'ResponseAssertion', guiclass='AssertionGui', testclass='ResponseAssertion', testname='Магазин містить «Vodafone»')
            c = sub(ra, 'collectionProp', 'Asserion.test_strings'); sub(c, 'stringProp', '0', 'Vodafone')
            sub(ra, 'stringProp', 'Assertion.test_field', 'Assertion.response_data')
            sub(ra, 'boolProp', 'Assertion.assume_success', 'false'); sub(ra, 'intProp', 'Assertion.test_type', '2')
            hh.append(ht())
        tch.append(hh)

rs = ET.SubElement(tph, 'ResultSaver', guiclass='ResultSaverGui', testclass='ResultSaver', testname='Зберегти відповіді з помилками')
sub(rs, 'stringProp', 'FileSaver.filename', 'results/failed/${__P(tag,run)}_')
sub(rs, 'boolProp', 'FileSaver.errorsonly', 'true'); sub(rs, 'boolProp', 'FileSaver.successonly', 'false')
sub(rs, 'boolProp', 'FileSaver.skipsuffix', 'false'); sub(rs, 'boolProp', 'FileSaver.skipautonumber', 'false')
sub(rs, 'stringProp', 'FileSaver.variablename', '')
tph.append(ht())

vrt = ET.SubElement(tph, 'ResultCollector', guiclass='ViewResultsFullVisualizer', testclass='ResultCollector', testname='View Results Tree', enabled='false')
sub(vrt, 'boolProp', 'ResultCollector.error_logging', 'false'); sub(vrt, 'stringProp', 'filename', '')
tph.append(ht())

ET.indent(plan, '  ')
open(dst, 'w', encoding='utf-8').write('<?xml version="1.0" encoding="UTF-8"?>\n' + ET.tostring(plan, encoding='unicode') + '\n')
print('recorded', len(samplers), 'kept', len(kept), 'dropped', sum(dropped.values()))
for k, v in sorted(dropped.items(), key=lambda x: -x[1]): print('  -', v, k)
for gi_, g in enumerate(groups):
    meth = {}
    for e, h in g: m = props(e).get('HTTPSampler.method'); meth[m] = meth.get(m, 0) + 1
    print(PAGES[gi_][0], len(g), meth)
