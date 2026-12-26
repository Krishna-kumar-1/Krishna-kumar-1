#!/usr/bin/env python3
"""Turn a year of GitHub contributions into a wheat field (SVG).

Every tile is one day. The more contributions that day, the taller the wheat.
Usage:  GITHUB_TOKEN=... python wheat_field.py <login> <out.svg>
        python wheat_field.py --from-json calendar.json <out.svg>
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
W, H = 1200, 420
CELL, SHIFT, ROW = 19.4, 8.6, 15.0     # week step, slant per weekday, weekday step
X0, Y0 = 44, 252
QUERY = """query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
totalContributions weeks{contributionDays{date contributionCount}}}}}}"""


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


def text(x, y, s, size, fill, font="R", anchor="start"):
    g, k = GLYPHS[font], size / 1000
    w = sum(g[c][0] for c in s) * k
    x -= {"start": 0, "middle": w / 2, "end": w}[anchor]
    out = []
    for c in s:
        if g[c][1]:
            out.append(f'<path transform="translate({x:.1f} {y})scale({k:.4f})" d="{g[c][1]}"/>')
        x += g[c][0] * k
    return f'<g fill="{fill}">{"".join(out)}</g>'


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


def draw(days):
    days = sorted(days)
    first = dt.date.fromisoformat(days[0][0])
    lead = (first.weekday() + 1) % 7                     # weeks start on Sunday
    total, top = sum(n for _, n in days), max(n for _, n in days) or 1
    cur, best = streaks(days)
    rnd = random.Random(7)
    o = [
        '<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#2f7fd6"/><stop offset=".62" stop-color="#bfe0f7"/>'
        '<stop offset="1" stop-color="#ffe9bd"/></linearGradient><linearGradient id="g" x2="0" y2="1"><stop stop-color="#c79a4b"/>'
        '<stop offset="1" stop-color="#8d6530"/></linearGradient><clipPath id="c"><rect width="1200" height="420" rx="22"/></clipPath></defs>',
        f'<g clip-path="url(#c)"><rect width="{W}" height="{H}" fill="url(#s)"/>',
        '<g fill="#fff"><g class="d"><rect x="1010" y="50" width="128" height="26" rx="13"/><circle cx="1050" cy="50" r="24"/><circle cx="1088" cy="42" r="30"/></g>'
        '<g class="d e"><rect x="300" y="146" width="104" height="20" rx="10"/><circle cx="334" cy="146" r="18"/><circle cx="364" cy="141" r="23"/></g></g>',
        '<path d="M0 214Q180 168 380 206T760 196T1200 204V260H0z" fill="#8fbf8f"/><path d="M0 232Q240 196 520 226T1200 220V270H0z" fill="#d9b562"/>',
        f'<path d="M0 240H{W}V{H}H0z" fill="url(#g)"/>']
    wheat, peak, sprouts = [], None, []
    for i, (date, n) in enumerate(days):
        k = i + lead
        wk, wd = k // 7, k % 7
        x, y = X0 + wk * CELL + wd * SHIFT, Y0 + wd * ROW
        d = f"M{x:.1f} {y:.1f}h{CELL-2.4:.1f}l{SHIFT-1.2:.1f} {ROW-2.4:.1f}h-{CELL-2.4:.1f}z"
        o.append(f'<path d="{d}" fill="{"#6f4c22" if n else "#7c5729"}" opacity="{1 if n else .62}"/>')
        if not n:                                        # an empty day still grows a sprout
            sx, sy = x + CELL / 2 + SHIFT / 2 - 1, y + ROW - 5
            sprouts.append(f"M{sx:.1f} {sy:.1f}q-1 -5 -5 -7M{sx:.1f} {sy:.1f}q1 -6 5 -8")
            continue
        h = 20 + 118 * math.log1p(n) / math.log1p(max(top, 12))
        cx, by = x + CELL / 2 + SHIFT / 2 - 1.5, y + ROW - 4
        if n == top and peak is None:
            peak = (cx, by - h, n)
        stalks = 5 + min(4, n // 2)
        p, heads = [], []
        for s in range(stalks):
            f = (s - (stalks - 1) / 2) / max(1, (stalks - 1) / 2)
            bx, tx = cx + f * 6.5, cx + f * 11 + rnd.uniform(-1.5, 1.5)
            ty = by - h * rnd.uniform(.84, 1.0)
            p.append(f"M{bx:.1f} {by:.1f}Q{bx:.1f} {(by+ty)/2:.1f} {tx:.1f} {ty:.1f}")
            heads.append(f'<ellipse cx="{tx:.1f}" cy="{ty:.1f}" rx="3" ry="8.5" transform="rotate({f*12:.0f} {tx:.1f} {ty:.1f})"/>')
        tone = ["#f6cf6a", "#ffd977", "#eebc4a"][i % 3]
        wheat.append(f'<g class="w" style="animation-delay:-{(wk*.11+wd*.2)%3.4:.2f}s;transform-origin:{cx:.1f}px {by:.1f}px">'
                     f'<path d="{"".join(p)}" fill="none" stroke="#c98f2c" stroke-width="2.2"/><g fill="{tone}" stroke="#b9801f" stroke-width=".8">{"".join(heads)}</g></g>')
    o.append(f'<path d="{"".join(sprouts)}" fill="none" stroke="#9db548" stroke-width="2.2" stroke-linecap="round"/>')
    o += wheat
    # month names along the front edge
    seen, last = set(), -99
    for i, (date, _) in enumerate(days):
        m = date[:7]
        if m not in seen:
            seen.add(m)
            wk = (i + lead) // 7
            if date[8:] <= "07" and wk - last >= 3 and wk < 52:
                last = wk
                o.append(text(X0 + wk * CELL + 7 * SHIFT, Y0 + 7 * ROW + 24, dt.date.fromisoformat(date).strftime("%b"), 17, "#ffe9bd"))
    # the farmer stands beside the best day
    if peak:
        px, _, n = peak
        fx = px - 78 if px > 220 else px + 78
        fy = Y0 + 7 * ROW - 1
        o.append(f'<g transform="translate({fx:.0f} {fy:.0f})scale(1.3)"><path d="M-6 -22V-2M6 -22V-2" stroke="#2b3040" stroke-width="7" stroke-linecap="round"/>'
                 '<rect x="-13" y="-52" width="26" height="33" rx="11" fill="#1f6fd1"/><path d="M12 -44Q26 -48 27 -68" fill="none" stroke="#1f6fd1" stroke-width="7" stroke-linecap="round"/>'
                 '<circle cx="27" cy="-71" r="5" fill="#fff"/><circle cy="-70" r="20" fill="#fdfaf2"/><path d="M-21 -74A21 21 0 0 1 21 -74Q0 -82 -21 -74z" fill="#e2362a"/>'
                 '<g fill="none" stroke="#16171c" stroke-width="2.2"><circle cx="-7" cy="-69" r="5.5"/><circle cx="7" cy="-69" r="5.5"/><path d="M-6 -58q6 5 12 0" stroke-linecap="round"/></g>'
                 '<circle cx="-7" cy="-69" r="2" fill="#16171c"/><circle cx="7" cy="-69" r="2" fill="#16171c"/></g>')
    # figures
    x = 48
    for value, label in ((f"{total:,}", "contributions in a year"), (str(best), "longest streak, days"), (str(cur), "current streak, days"), (str(top), "best single day")):
        o.append(text(x, 78, value, 58, "#ffffff", "L") + text(x + 2, 108, label, 19, "#0d2f57"))
        x += max(sum(GLYPHS["R"][c][0] for c in label) * .019, sum(GLYPHS["L"][c][0] for c in value) * .058) + 44
    o.append("</g>")
    css = ("@keyframes w{from{transform:skewX(-3deg)}to{transform:skewX(5deg)}}.w{animation:w 1.7s ease-in-out infinite alternate}"
           "@keyframes d{from{transform:translateX(-40px)}to{transform:translateX(60px)}}.d{animation:d 24s ease-in-out infinite alternate}.e{animation-duration:32s}"
           "@media (prefers-reduced-motion:reduce){*{animation:none!important}}")
    title = f"{total} contributions in the last year drawn as a wheat field, longest streak {best} days"
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{title}">'
            f"<title>{title}</title><style>{css}</style>{''.join(o)}</svg>")


if __name__ == "__main__":
    if sys.argv[1] == "--from-json":
        days, out = [tuple(d) for d in json.loads(Path(sys.argv[2]).read_text())], sys.argv[3]
    else:
        days, out = fetch(sys.argv[1]), sys.argv[2]
    Path(out).write_text(draw(days), encoding="utf-8")
    print(f"wrote {out}: {sum(n for _, n in days)} contributions over {len(days)} days")
