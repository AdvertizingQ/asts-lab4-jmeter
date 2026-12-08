"""
ЛР4: аналіз результатів прогонів JMeter (results/u01.jtl ... u50.jtl).

JMeter не порівнює кілька прогонів між собою, тому таблиці й графіки порівняння
рівнів навантаження будує цей скрипт. Перцентилі рахуються тим самим методом, що й
у HTML-звіті JMeter (Apache Commons Math Percentile, оцінка за позицією p*(n+1)).

Запуск:  python charts.py <папка з jtl> <папка для графіків>
"""
import csv, json, math, os, re, sys, collections
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

LEVELS = [("u01", 1), ("u03", 3), ("u05", 5), ("u10", 10)]
WAF_RUNS = [("u10", 10), ("u25", 25)]  # прогони, де спрацював захист сайту
THINK = 3.5  # середня пауза Uniform Random Timer 2–5 с
TC_RE = re.compile(r"^\d\d [^\d]")          # "01 Головна" — Transaction Controller
PAGES = ["01 Головна", "02 Тарифи", "03 Інтернет для дому", "04 Послуги", "05 Підтримка", "06 Інтернет-магазин"]

# палітра (reference palette зі skill dataviz, світла тема)
C = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17"]
INK, INK2, GRID = "#191919", "#666666", "#e6e6e6"


def pct(values, p):
    """Перцентиль як у JMeter (Commons Math, legacy): позиція p*(n+1)/100."""
    v = sorted(values); n = len(v)
    if n == 0: return float("nan")
    if n == 1: return v[0]
    pos = p * (n + 1) / 100
    if pos < 1: return v[0]
    if pos >= n: return v[-1]
    lo = int(math.floor(pos)); d = pos - lo
    return v[lo - 1] + d * (v[lo] - v[lo - 1])


def kind(row):
    url = row["URL"]; code = row["responseCode"]; path = url.split("?")[0]
    if code == "304": return "кеш 304"
    if "content.vodafone.ua/api/" in url: return "API (content)"
    if re.search(r"\.(js|css|woff2?|ttf|eot|png|jpe?g|webp|svg|gif|ico)$", path): return "статика 200"
    return "сторінки HTML"


def load(path):
    rows = list(csv.DictReader(open(path, encoding="utf-8")))
    for r in rows:
        r["elapsed"] = int(r["elapsed"]); r["timeStamp"] = int(r["timeStamp"])
        r["bytes"] = int(r["bytes"]); r["allThreads"] = int(r["allThreads"])
    return rows


def onset(rows, step=10000, share=0.2):
    """Початок блокування: перше 10-секундне вікно, де невдалих запитів понад 20 %."""
    req = [r for r in rows if not TC_RE.match(r["label"])]
    t0 = min(r["timeStamp"] for r in req); b = collections.defaultdict(lambda: [0, 0])
    for r in req: b[(r["timeStamp"] - t0) // step][r["success"] != "true"] += 1
    for k in sorted(b):
        if b[k][1] > share * sum(b[k]): return t0 + k * step
    return None


def timeline(rows, step=10000):
    req = [r for r in rows if not TC_RE.match(r["label"])]
    t0 = min(r["timeStamp"] for r in req); b = collections.defaultdict(lambda: [0, 0])
    for r in req: b[(r["timeStamp"] - t0) // step][r["success"] != "true"] += 1
    return [(k * step / 1000, b[k][0], b[k][1]) for k in sorted(b)]


def analyse(rows, until=None):
    if until is not None: rows = [r for r in rows if r["timeStamp"] < until]
    tc = [r for r in rows if TC_RE.match(r["label"])]
    req = [r for r in rows if not TC_RE.match(r["label"])]
    t0 = min(r["timeStamp"] for r in req); t1 = max(r["timeStamp"] + r["elapsed"] for r in req)
    dur = (t1 - t0) / 1000
    el = [r["elapsed"] for r in req]
    fail = [r for r in req if r["success"] != "true"]
    pages = {}
    for p in PAGES:
        e = [r["elapsed"] for r in tc if r["label"] == p]
        pages[p] = {"n": len(e), "median": pct(e, 50), "p95": pct(e, 95), "mean": sum(e) / len(e) if e else float("nan")}
    kinds = collections.defaultdict(list)
    for r in req: kinds[kind(r)].append(r["elapsed"])
    codes = collections.Counter(r["responseCode"] for r in req)
    X = len(tc) / dur; R = sum(r["elapsed"] for r in tc) / len(tc) / 1000
    return {
        "requests": len(req), "duration_s": dur, "rps": len(req) / dur, "pages_ps": X,
        "failed": len(fail), "fail_pct": 100 * len(fail) / len(req),
        "fail_codes": collections.Counter(f"{r['responseCode']} {r['responseMessage'][:40]}" for r in fail).most_common(5),
        "median": pct(el, 50), "p90": pct(el, 90), "p95": pct(el, 95), "p99": pct(el, 99), "mean": sum(el) / len(el),
        "max": max(el), "traffic_mb": sum(r["bytes"] for r in req) / 1e6,
        "pages": pages,
        "kinds": {k: {"n": len(v), "median": pct(v, 50), "p95": pct(v, 95)} for k, v in kinds.items()},
        "codes": dict(codes),
        "little": {"X": X, "R": R, "N": X * (R + THINK), "active_avg": sum(r["allThreads"] for r in req) / len(req)},
        "iterations": pages["06 Інтернет-магазин"]["n"],
    }


def style(ax, title, ylabel):
    ax.set_title(title, loc="left", fontsize=12, color=INK, pad=10)
    ax.set_ylabel(ylabel, color=INK2)
    ax.grid(axis="y", color=GRID, linewidth=0.8); ax.set_axisbelow(True)
    for s in ("top", "right"): ax.spines[s].set_visible(False)
    for s in ("left", "bottom"): ax.spines[s].set_color("#bbbbbb")
    ax.tick_params(colors=INK2)


def bars(ax, groups, series, values, colors, fmt="{:.0f}", label_last=True):
    n = len(series); w = 0.8 / n
    for i, s in enumerate(series):
        xs = [g + (i - (n - 1) / 2) * w for g in range(len(groups))]
        b = ax.bar(xs, values[i], w * 0.92, color=colors[i], label=s, edgecolor="white", linewidth=1)
    ax.set_xticks(range(len(groups))); ax.set_xticklabels(groups)


def main(src, out):
    os.makedirs(out, exist_ok=True)
    res = {}
    waf = {}
    for name, users in LEVELS:
        p = os.path.join(src, name + ".jtl")
        if not os.path.exists(p): continue
        rows = load(p); t = onset(rows)
        res[users] = analyse(rows, t)
        if t is not None:
            full = analyse(rows); t0 = min(r["timeStamp"] for r in rows)
            res[users]["blocked_after_s"] = (t - t0) / 1000
            res[users]["full_run"] = {k: full[k] for k in ("requests", "failed", "fail_pct", "rps", "duration_s", "codes", "fail_codes")}
    for name, users in WAF_RUNS:
        p = os.path.join(src, name + ".jtl")
        if os.path.exists(p):
            rows = load(p); t = onset(rows); t0 = min(r["timeStamp"] for r in rows)
            req = [r for r in rows if not TC_RE.match(r["label"])]
            before = [r for r in req if t is None or r["timeStamp"] < t]
            waf[users] = {"timeline": timeline(rows), "onset_s": (t - t0) / 1000 if t else None,
                          "requests_before": len(before), "rps_before": len(before) / ((t - t0) / 1000) if t else None,
                          "requests_total": len(req), "failed_total": sum(r["success"] != "true" for r in req),
                          "fail_codes": collections.Counter(f"{r['responseCode']} {r['responseMessage'][:45]}" for r in req if r["success"] != "true").most_common(3)}
    res_out = dict(res); res_out["waf"] = waf
    json.dump(res_out, open(os.path.join(out, "summary.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    lv = sorted(res); lab = [f"{u}*" if "blocked_after_s" in res[u] else f"{u}" for u in lv]
    plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 10})

    # 1. пропускна здатність — два окремі графіки (різні одиниці, без другої осі)
    fig, axs = plt.subplots(1, 2, figsize=(10, 3.8))
    axs[0].plot(lv, [res[u]["rps"] for u in lv], color=C[0], marker="o", lw=2, ms=7)
    for u in lv: axs[0].annotate(f"{res[u]['rps']:.1f}", (u, res[u]["rps"]), textcoords="offset points", xytext=(0, 8), ha="center", color=INK, fontsize=9)
    style(axs[0], "Запитів за секунду", "запитів/с"); axs[0].set_xlabel("користувачів", color=INK2); axs[0].set_xticks(lv); axs[0].set_xticklabels(lab)
    axs[1].plot(lv, [res[u]["pages_ps"] for u in lv], color=C[1], marker="o", lw=2, ms=7)
    for u in lv: axs[1].annotate(f"{res[u]['pages_ps']:.2f}", (u, res[u]["pages_ps"]), textcoords="offset points", xytext=(0, 8), ha="center", color=INK, fontsize=9)
    style(axs[1], "Сторінок за секунду", "сторінок/с"); axs[1].set_xlabel("користувачів", color=INK2); axs[1].set_xticks(lv); axs[1].set_xticklabels(lab)
    if any("blocked_after_s" in res[u] for u in lv):
        fig.text(0.01, 0.01, "* лише до спрацювання захисту сайту (перші ~105 с прогону, переважно з порожнім кешем)", fontsize=8, color=INK2)
    for a in axs: a.set_ylim(0, a.get_ylim()[1] * 1.15)
    fig.tight_layout(rect=(0, 0.04, 1, 1)); fig.savefig(os.path.join(out, "throughput.png"), dpi=160); plt.close(fig)

    # 2. медіана і p95 часу сторінок (два графіки поруч, однакова шкала)
    fig, axs = plt.subplots(1, 2, figsize=(11, 4.2), sharey=True)
    for ax, key, ttl in ((axs[0], "median", "Медіана часу сторінки"), (axs[1], "p95", "p95 часу сторінки")):
        vals = [[res[u]["pages"][p][key] / 1000 for u in lv] for p in PAGES]
        bars(ax, lab, [p[3:] for p in PAGES], vals, C)
        style(ax, ttl, "секунд"); ax.set_xlabel("користувачів", color=INK2)
    axs[1].legend(frameon=False, fontsize=8, loc="upper left", bbox_to_anchor=(1.0, 1.0))
    fig.tight_layout(); fig.savefig(os.path.join(out, "pages.png"), dpi=160); plt.close(fig)

    # 3. p95 за типом запиту
    kinds = ["сторінки HTML", "API (content)", "статика 200", "кеш 304"]
    kinds = [k for k in kinds if any(k in res[u]["kinds"] for u in lv)]
    fig, ax = plt.subplots(figsize=(8.5, 4))
    vals = [[res[u]["kinds"].get(k, {"p95": 0})["p95"] for u in lv] for k in kinds]
    bars(ax, lab, kinds, vals, C)
    style(ax, "p95 часу відповіді за типом запиту", "мс"); ax.set_xlabel("користувачів", color=INK2)
    ax.legend(frameon=False, fontsize=9, ncol=4, loc="upper left")
    ax.set_ylim(0, ax.get_ylim()[1] * 1.15)
    fig.tight_layout(); fig.savefig(os.path.join(out, "kinds.png"), dpi=160); plt.close(fig)

    # 4. статус-коди (частка, %)
    codes = sorted({c for u in lv for c in res[u]["codes"]}, key=lambda c: -sum(res[u]["codes"].get(c, 0) for u in lv))
    fig, ax = plt.subplots(figsize=(8.5, 3.8))
    left = [0] * len(lv)
    for i, c in enumerate(codes):
        share = [100 * res[u]["codes"].get(c, 0) / res[u]["requests"] for u in lv]
        ax.barh(lab, share, left=left, color=C[i % len(C)], label=c, edgecolor="white", linewidth=2)
        for j, s in enumerate(share):
            if s >= 6: ax.text(left[j] + s / 2, j, f"{s:.0f}%", ha="center", va="center", color="white", fontsize=9)
        left = [l + s for l, s in zip(left, share)]
    ax.set_xlim(0, 100); ax.set_xlabel("% запитів", color=INK2); ax.set_ylabel("користувачів", color=INK2)
    ax.set_title("Розподіл статус-кодів", loc="left", fontsize=12, color=INK, pad=10)
    for s in ("top", "right"): ax.spines[s].set_visible(False)
    ax.legend(frameon=False, ncol=len(codes), loc="lower left", bbox_to_anchor=(0, 1.08), fontsize=9)
    fig.tight_layout(); fig.savefig(os.path.join(out, "codes.png"), dpi=160); plt.close(fig)

    # 5. спрацювання захисту сайту: успішні й обірвані запити кожні 10 с
    if waf:
        fig, axs = plt.subplots(1, len(waf), figsize=(5.2 * len(waf), 3.8), sharey=True)
        axs = axs if len(waf) > 1 else [axs]
        for ax, u in zip(axs, sorted(waf)):
            tl = waf[u]["timeline"]; xs = [t for t, _, _ in tl]
            ax.bar(xs, [o for _, o, _ in tl], 9, color=C[0], label="успішні", edgecolor="white", linewidth=1)
            ax.bar(xs, [e for _, _, e in tl], 9, bottom=[o for _, o, _ in tl], color=C[1], label="помилки (Connection reset)", edgecolor="white", linewidth=1)
            if waf[u]["onset_s"] is not None: ax.axvline(waf[u]["onset_s"], color=INK2, ls="--", lw=1)
            style(ax, f"{u} користувачів", "запитів за 10 с"); ax.set_xlabel("секунди від початку", color=INK2)
        h, l = axs[0].get_legend_handles_labels()
        fig.legend(h, l, frameon=False, fontsize=9, loc="upper center", ncol=2)
        fig.tight_layout(rect=(0, 0, 1, 0.92)); fig.savefig(os.path.join(out, "waf.png"), dpi=160); plt.close(fig)

    for u in lv:
        r = res[u]
        print(f"{u:>3} users: {r['requests']} req, {r['rps']:.1f}/s, pages {r['pages_ps']:.2f}/s, fail {r['failed']} ({r['fail_pct']:.2f}%), "
              f"med {r['median']:.0f} p95 {r['p95']:.0f} p99 {r['p99']:.0f} ms, {r['traffic_mb']:.1f} MB, iterations {r['iterations']}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "results", sys.argv[2] if len(sys.argv) > 2 else "charts")
