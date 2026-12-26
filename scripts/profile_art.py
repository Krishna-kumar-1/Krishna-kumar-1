#!/usr/bin/env python3
"""Draw two animated SVGs from a year of GitHub contributions.

  skyline.svg   the last 32 weeks as an isometric city; taller towers are busier days
  arcade.svg    the full year as a space shooter; the ship clears every active day

Usage:  GITHUB_TOKEN=... python profile_art.py <login> <out_dir>
        python profile_art.py --from-json calendar.json <out_dir>
No dependencies outside the standard library.
"""
import datetime as dt
import json
import math
import os
import random
import sys
import urllib.request
from pathlib import Path

GLYPHS = json.loads((Path(__file__).parent / "glyphs.json").read_text())
QUERY = """query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
totalContributions weeks{contributionDays{date contributionCount}}}}}}"""
REDUCED = "@media (prefers-reduced-motion:reduce){*{animation:none!important}}"
RAMP = [(0.0, "#22d3ee"), (0.38, "#7c6cff"), (0.70, "#ff4fa3"), (1.0, "#ffc83d")]


def fetch(login):
    body = json.dumps({"query": QUERY, "variables": {"login": login}}).encode()
    req = urllib.request.Request(
        "https://api.github.com/graphql", body,
        {"Authorization": "bearer " + os.environ["GITHUB_TOKEN"], "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = json.load(r)
    if data.get("errors") or not (data.get("data") or {}).get("user"):
        raise SystemExit("GitHub API error: %s" % data.get("errors"))
    cal = data["data"]["user"]["contributionsCollection"]["contributionCalendar"]
    return [(d["date"], d["contributionCount"]) for w in cal["weeks"] for d in w["contributionDays"]]


# ---------------------------------------------------------------- helpers
def rgb(h):
    return [int(h[i:i + 2], 16) for i in (1, 3, 5)]


def mix(a, b, t):
    return "#%02x%02x%02x" % tuple(round(x + (y - x) * t) for x, y in zip(rgb(a), rgb(b)))


def ramp(t):
    for (a, ca), (b, cb) in zip(RAMP, RAMP[1:]):
        if t <= b:
            return mix(ca, cb, (t - a) / (b - a))
    return RAMP[-1][1]


def width(s, size, font="R"):
    return sum(GLYPHS[font][c][0] for c in s) * size / 1000


def text(x, y, s, size, fill, font="R", anchor="start", extra=""):
    k = size / 1000
    x -= {"start": 0, "middle": width(s, size, font) / 2, "end": width(s, size, font)}[anchor]
    out = []
    for c in s:
        adv, d = GLYPHS[font][c]
        if d:
            out.append(f'<path transform="translate({x:.1f} {y})scale({k:.4f})" d="{d}"/>')
        x += adv * k
    return f'<g fill="{fill}" {extra}>{"".join(out)}</g>'


def streaks(days):
    best = run = 0
    for _, n in days:
        run = run + 1 if n else 0
        best = max(best, run)
    tail = [n for _, n in days]
    if tail and tail[-1] == 0:          # today may simply not have started yet
        tail.pop()
    cur = 0
    while tail and tail[-1]:
        cur += 1
        tail.pop()
    return cur, best


def stars(rnd, n, w, h):
    return "".join(
        f'<circle class="t" style="animation-delay:-{rnd.random()*4:.1f}s" cx="{rnd.random()*w:.0f}" cy="{rnd.random()*h:.0f}" r="{rnd.choice([.8,1,1.3,1.8])}"/>'
        for _ in range(n))


def weekday(date):                       # Sunday first, like GitHub
    return (dt.date.fromisoformat(date).weekday() + 1) % 7


def svg(w, h, title, css, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{title}">'
            f"<title>{title}</title><style>{css}{REDUCED}</style>{body}</svg>")


# ---------------------------------------------------------------- the city
def skyline(days, weeks=32):
    W, H, A, B = 1200, 560, 17.2, 8.6    # half tile width and height
    rnd = random.Random(4)
    days = sorted(days)
    total, top = sum(n for _, n in days), max(n for _, n in days)
    cur, best = streaks(days)
    peak = max(range(len(days)), key=lambda i: days[i][1])
    lead = weekday(days[0][0])
    last = (len(days) - 1 + lead) // 7
    ox, oy = 560, 158
    o = ['<defs><linearGradient id="s" x2=".25" y2="1"><stop stop-color="#0a1038"/><stop offset=".55" stop-color="#2b1263"/><stop offset="1" stop-color="#6b1a63"/></linearGradient>'
         '<radialGradient id="h"><stop stop-color="#ff5fae" stop-opacity=".55"/><stop offset="1" stop-color="#ff5fae" stop-opacity="0"/></radialGradient>'
         '<linearGradient id="k" y1="1" y2="0"><stop stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
         '<clipPath id="c"><rect width="1200" height="560" rx="22"/></clipPath></defs>',
         f'<g clip-path="url(#c)"><rect width="{W}" height="{H}" fill="url(#s)"/><g fill="#fff">{stars(rnd, 90, W, 330)}</g>',
         '<ellipse cx="900" cy="410" rx="520" ry="210" fill="url(#h)"/>']
    # the ground slab the city stands on
    P = lambda wk, wd: (ox + (wk - wd) * A, oy + (wk + wd) * B)
    c = [P(-.6, -.6), P(weeks + .6, -.6), P(weeks + .6, 7.6), P(-.6, 7.6)]
    o.append(f'<path d="M{c[3][0]:.0f} {c[3][1]:.0f}L{c[2][0]:.0f} {c[2][1]:.0f}V{c[2][1]+16:.0f}L{c[3][0]:.0f} {c[3][1]+16:.0f}z" fill="#120a35"/>'
             f'<path d="M{c[2][0]:.0f} {c[2][1]:.0f}L{c[1][0]:.0f} {c[1][1]:.0f}V{c[1][1]+16:.0f}L{c[2][0]:.0f} {c[2][1]+16:.0f}z" fill="#0c0726"/>'
             '<path d="M' + "L".join(f"{x:.0f} {y:.0f}" for x, y in c) + 'z" fill="#1c1150" stroke="#5b46c9" stroke-width="1.5"/>')
    cells, flat = [], []
    for i, (date, n) in enumerate(days):
        wk = (i + lead) // 7 - (last - weeks + 1)
        if wk >= 0:
            cells.append((wk + (i + lead) % 7, wk, (i + lead) % 7, n, i))
    tag = None
    towers = []
    for _, wk, wd, n, i in sorted(cells):
        x, y = P(wk, wd)
        a, b = A * .86, B * .86
        y += B
        if not n:
            flat.append(f"M{x:.1f} {y-b:.1f}l{a:.1f} {b:.1f}l-{a:.1f} {b:.1f}l-{a:.1f} -{b:.1f}z")
            continue
        t = math.log1p(n) / math.log1p(max(top, 12))
        h, col = 14 + 200 * t ** 1.25, ramp(t)
        l, r = mix(col, "#1a0d4a", .30), mix(col, "#0d0630", .56)
        g = [f'<path d="M{x-a:.1f} {y-h:.1f}L{x:.1f} {y+b-h:.1f}V{y+b:.1f}L{x-a:.1f} {y:.1f}z" fill="{l}"/>',
             f'<path d="M{x+a:.1f} {y-h:.1f}L{x:.1f} {y+b-h:.1f}V{y+b:.1f}L{x+a:.1f} {y:.1f}z" fill="{r}"/>',
             f'<path d="M{x:.1f} {y-b-h:.1f}l{a:.1f} {b:.1f}l-{a:.1f} {b:.1f}l-{a:.1f} -{b:.1f}z" fill="{mix(col, "#ffffff", .32)}"/>']
        # lit windows, two columns a face
        win = [[], []]
        for f in range(int((h - 16) // 11)):
            for u in (.28, .66):
                for side in (0, 1):
                    if rnd.random() < .78:
                        s = -1 if side == 0 else 1
                        px, py = x + s * a * (1 - u), y + b * u - h + 12 + f * 11
                        win[rnd.random() < .16].append(f"M{px-1.7:.1f} {py:.1f}l3.4 {-s*-1.7 if side==0 else -1.7:.1f}v4.4l-3.4 {-(-s*-1.7) if side==0 else 1.7:.1f}z")
        if win[0]:
            g.append(f'<path d="{"".join(win[0])}" fill="#fff4c9" opacity=".82"/>')
        if win[1]:
            g.append(f'<path class="f" style="animation-delay:-{rnd.random()*5:.1f}s" d="{"".join(win[1])}" fill="#fff4c9"/>')
        towers.append(f'<g class="b" style="animation-delay:{(wk+wd)*.035:.2f}s;transform-origin:{x:.0f}px {y+b:.0f}px">{"".join(g)}</g>')
        if i == peak:
            tag = (x, y - b - h, n, dt.date.fromisoformat(days[i][0]))
    o.append(f'<path d="{"".join(flat)}" fill="#2a1a70" stroke="#4836a8" stroke-width=".8"/>')
    o += towers
    # month names along the front edge
    seen = set()
    for _, wk, wd, n, i in sorted(cells, key=lambda q: q[4]):
        d = dt.date.fromisoformat(days[i][0])
        if (d.year, d.month) not in seen and d.day <= 7 and wk < weeks - 1:
            seen.add((d.year, d.month))
            x, y = P(wk, 8.5)
            o.append(text(x - 6, y + 22, d.strftime("%b"), 17, "#cdbdfd", anchor="end"))
    if tag:                              # a beam over the best day
        x, y, n, d = tag
        o.append(f'<path class="p" d="M{x-9:.0f} {y:.0f}L{x-22:.0f} {y-90:.0f}H{x+22:.0f}L{x+9:.0f} {y:.0f}z" fill="url(#k)"/>')
        label = f"{n} on {d.day} {d.strftime('%b')}"
        w = width(label, 20) + 30
        lx = min(max(x, w / 2 + 14), W - w / 2 - 14)
        ly = max(y - 104, 34)
        o.append(f'<rect x="{lx-w/2:.0f}" y="{ly-22:.0f}" width="{w:.0f}" height="33" rx="16.5" fill="#ffc83d"/>' + text(lx, round(ly + 1.5), label, 20, "#2b1200", anchor="middle"))
    # figures
    o.append(text(48, 104, f"{total:,}", 74, "#ffffff", "L") + text(50, 138, "contributions in the last year", 22, "#d9cdfb"))
    y = 408
    for v, label, col in ((best, "longest streak, days", "#ff7dbb"), (cur, "current streak, days", "#5fe3f5"), (sum(1 for _, n in days if n), "active days", "#ffd15c")):
        o.append(text(48, y, str(v), 34, col, "L") + text(50 + max(78, width(str(v), 34, "L") + 14), y - 2, label, 21, "#d9cdfb"))
        y += 50
    o.append("</g>")
    css = ("@keyframes b{from{transform:scaleY(.3)}}.b{animation:b .9s cubic-bezier(.2,1.3,.4,1) backwards}"
           "@keyframes t{50%{opacity:.25}}.t{animation:t 3.6s ease-in-out infinite}@keyframes f{0%,60%{opacity:.85}64%,96%{opacity:.12}}.f{animation:f 5s steps(1) infinite}"
           "@keyframes p{50%{opacity:.35}}.p{animation:p 2.4s ease-in-out infinite}")
    return svg(W, H, f"{total} contributions in the last year drawn as a night skyline, longest streak {best} days", css, "".join(o))


# ---------------------------------------------------------------- the shooter
def arcade(days):
    W, H, C, G = 1200, 324, 17, 4
    rnd = random.Random(9)
    days = sorted(days)
    lead = weekday(days[0][0])
    X0, Y0, SY = (W - 53 * (C + G) + G) / 2, 60, 270
    cols = {}
    for i, (_, n) in enumerate(days):
        wk, wd = divmod(i + lead, 7)
        if n:
            cols.setdefault(wk, []).append((wd, n))
    order = sorted(cols)
    D = max(12.0, min(26.0, 5 + len(order) * .62))   # one clock drives everything
    t0, t1 = 1.0, D - 3.4
    hit = {wk: t0 + (t1 - t0) * (j + 1) / max(1, len(order)) for j, wk in enumerate(order)}
    kt = lambda *a: ";".join(f"{min(1, max(0, v / D)):.4f}" for v in a)
    anim = lambda attr, vals, times, extra="": f'<animate attributeName="{attr}" dur="{D:.1f}s" repeatCount="indefinite" values="{vals}" keyTimes="{times}" {extra}/>'
    colour = lambda n: "#ffc83d" if n >= 10 else "#ff4fa3" if n >= 5 else "#8b7bff" if n >= 3 else "#22d3ee"
    cx = lambda wk: X0 + wk * (C + G) + C / 2
    o = ['<defs><linearGradient id="s" x2=".2" y2="1"><stop stop-color="#050a24"/><stop offset="1" stop-color="#1d0f4d"/></linearGradient><radialGradient id="n"><stop stop-color="#5a2bd0" stop-opacity=".55"/><stop offset="1" stop-color="#5a2bd0" stop-opacity="0"/></radialGradient>'
         '<linearGradient id="l" y1="1" y2="0"><stop stop-color="#8ff4ff"/><stop offset="1" stop-color="#22d3ee" stop-opacity=".25"/></linearGradient><linearGradient id="u" x2="0" y2="1"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#9fb4ff"/></linearGradient>'
         f'<clipPath id="c"><rect width="{W}" height="{H}" rx="22"/></clipPath></defs><g clip-path="url(#c)"><rect width="{W}" height="{H}" fill="url(#s)"/>'
         '<ellipse cx="930" cy="300" rx="420" ry="190" fill="url(#n)"/><ellipse cx="180" cy="90" rx="330" ry="150" fill="url(#n)"/>'
         f'<g fill="#fff">{stars(rnd, 80, W, H)}</g>']
    empty = "".join(f"M{X0+((i+lead)//7)*(C+G)+C/2-1.6:.1f} {Y0+((i+lead)%7)*(C+G)+C/2:.1f}h3.2" for i, (_, n) in enumerate(days) if not n)
    o.append(f'<path d="{empty}" stroke="#5a55a8" stroke-width="3.2" stroke-linecap="round" opacity=".55"/>')
    score, marks = 0, [(0.0, 0)]
    for wk in order:
        x, th = cx(wk), hit[wk]
        cells = sorted(cols[wk], reverse=True)       # nearest the ship first
        y_top = Y0 + min(wd for wd, _ in cells) * (C + G) + C / 2
        o.append(f'<rect x="{x-2:.1f}" y="{y_top:.1f}" width="4" height="{SY-24-y_top:.1f}" rx="2" fill="url(#l)" opacity="0">'
                 + anim("opacity", "0;0;1;1;0;0", kt(0, th - .10, th - .04, th + .10, th + .20, D)) + "</rect>")
        for j, (wd, n) in enumerate(cells):
            y, tc, col = Y0 + wd * (C + G), th + j * .035, colour(n)
            o.append(f'<g><rect x="{x-C/2:.1f}" y="{y:.1f}" width="{C}" height="{C}" rx="4.5" fill="{col}"/><rect x="{x-C/2+3:.1f}" y="{y+3:.1f}" width="{C-6}" height="4" rx="2" fill="#fff" opacity=".45"/>'
                     + anim("opacity", "1;1;0;0;0;1;1", kt(0, tc, tc + .05, D - 1.7, D - 1.5 + wk * .012, D - 1.1 + wk * .012, D)) + "</g>")
            o.append(f'<circle cx="{x:.1f}" cy="{y+C/2:.1f}" r="4" fill="none" stroke="{col}" stroke-width="3" opacity="0">'
                     + anim("r", "4;4;22;22", kt(0, tc, tc + .42, D)) + anim("opacity", "0;0;1;0;0", kt(0, tc, tc + .03, tc + .42, D)) + "</circle>")
            bits = "".join(f"M{x+math.cos(a)*7:.1f} {y+C/2+math.sin(a)*7:.1f}l{math.cos(a)*9:.1f} {math.sin(a)*9:.1f}" for a in (rnd.random() + k * 1.257 for k in range(5)))
            o.append(f'<path d="{bits}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0">' + anim("opacity", "0;0;1;0;0", kt(0, tc, tc + .04, tc + .28, D)) + "</path>")
            score += n
        marks.append((th + .1, score))
    # ship: glides to each column, waits a beat, fires
    xs, ts = [W / 2], [0.0]
    for wk in order:
        prev = ts[-1]
        ts += [max(prev + .01, hit[wk] - .16), hit[wk] + .12]
        xs += [cx(wk), cx(wk)]
    ts += [D - 1.2, D]
    xs += [W / 2, W / 2]
    pos = ";".join(f"{x:.1f} {SY}" for x in xs)
    spl = ";".join([".4 0 .3 1"] * (len(xs) - 1))
    o.append(f'<g transform="translate({W/2} {SY})"><animateTransform attributeName="transform" type="translate" dur="{D:.1f}s" repeatCount="indefinite" values="{pos}" keyTimes="{kt(*ts)}" calcMode="spline" keySplines="{spl}"/>'
             '<path class="j" d="M-7 17L0 40L7 17z" fill="#ff9f43"/><path class="j" d="M-3.5 17L0 30L3.5 17z" fill="#fff3b0"/>'
             '<path d="M-9 4L-30 18V25L-8 19zM9 4L30 18V25L8 19z" fill="#ff4fa3"/><path d="M-30 8V26M30 8V26" stroke="#ffc83d" stroke-width="3.4" stroke-linecap="round"/>'
             '<path d="M0 -25C8 -14 11 2 9 20H-9C-11 2 -8 -14 0 -25z" fill="url(#u)"/><path d="M0 -13C4 -7 5 -1 4 4H-4C-5 -1 -4 -7 0 -13z" fill="#1f6fff"/></g>')
    # score
    o.append(text(X0, 38, "Score", 19, "#b9b4f5"))
    marks.append((D, None))
    for (a, v), (b, _) in zip(marks, marks[1:]):
        vis = "" if len(marks) == 2 else anim("opacity", "0;1;0", kt(0, a, b), 'calcMode="discrete"') if a else anim("opacity", "1;0", kt(0, b), 'calcMode="discrete"')
        o.append(f'<g opacity="{0 if v != score else 1}">{text(X0 + 62, 38, f"{v:,}", 21, "#ffffff", "L")}{vis}</g>')
    o.append(text(W - X0, 38, "one block is one active day", 19, "#b9b4f5", anchor="end") + "</g>")
    css = ("@keyframes t{50%{opacity:.2}}.t{animation:t 3.2s ease-in-out infinite}@keyframes j{50%{transform:scaleY(.62)}}.j{transform-origin:0 17px;animation:j .18s linear infinite}")
    return svg(W, H, f"A spaceship clears {sum(len(v) for v in cols.values())} active days from the contribution graph", css, "".join(o))


if __name__ == "__main__":
    if sys.argv[1] == "--from-json":
        days, out = [tuple(d) for d in json.loads(Path(sys.argv[2]).read_text())], Path(sys.argv[3])
    else:
        days, out = fetch(sys.argv[1]), Path(sys.argv[2])
    art = {"skyline.svg": skyline(days), "arcade.svg": arcade(days)}   # draw both before writing either
    out.mkdir(parents=True, exist_ok=True)
    for name, body in art.items():
        (out / name).write_text(body, encoding="utf-8")
    print(f"{sum(n for _, n in days)} contributions over {len(days)} days -> {', '.join(art)}")
