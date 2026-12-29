"""Writes the HyperFrames index.html for an Oh Wow! 3D episode from its Remotion episode JSON.

Timing, layout and caption animation mirror src/three/OhWow3D.tsx + src/timing.ts in the oh-wow repo.
"""
import html
import json
import math
import re
import sys

FPS = 30
ep_path, out_path = sys.argv[1], sys.argv[2]
ep = json.load(open(ep_path))

# ---- timeline (src/timing.ts) ----
def reading(text):
    clean = text.replace("*", "").strip()
    words = len([w for w in clean.split() if w])
    return 1.2 + max(words * 0.27, len(clean) * 0.055)

clamp = lambda v, lo, hi: min(hi, max(lo, v))
secs = [("hook", clamp(reading(ep["hook"]), 2.6, 4.5), None)]
secs += [("beat", b.get("seconds") or clamp(reading(b["text"]), 2.6, 5.5), i) for i, b in enumerate(ep["beats"])]
secs += [("reveal", clamp(reading(ep["reveal"]) + 1, 3.4, 6.5), None), ("outro", 2.6, None)]
clips = ep["narration"]["clips"]
VO_DELAY = 5
segs, frm = [], 0
for i, (kind, s, idx) in enumerate(secs):
    clip = clips[i]
    voice = clip["seconds"] + VO_DELAY / FPS + 0.35
    base = min(s, 2) if kind in ("hook", "outro") else s
    dur = round(max(base, voice) * FPS)
    segs.append(dict(kind=kind, idx=idx, frm=frm, dur=dur, clip=clip))
    frm += dur
TOTAL = frm
sec = lambda f: f"{f / FPS:.4f}".rstrip("0").rstrip(".")

# ---- caption text (src/doodle/DoodleText.tsx) ----
def units(text):
    out = []
    for part in [p for p in re.split(r"(\*[^*]+\*)", text) if p]:
        if part.startswith("*") and part.endswith("*"):
            out.append({"text": part[1:-1], "hl": True, "suffix": ""})
            continue
        rest = part
        if out and re.match(r"^\S", rest):
            m = re.match(r"^\S+", rest).group(0)
            out[-1]["suffix"] += m
            rest = rest[len(m):]
        out += [{"text": w, "hl": False, "suffix": ""} for w in rest.split()]
    return out

def doodle(text, size, at=6):
    t = at
    spans = []
    for u in units(text):
        start = t
        t += 5 if u["hl"] else 2.4
        word = html.escape(u["text"])
        suf = html.escape(u["suffix"])
        if u["hl"]:
            spans.append(f'<span class="w hl" data-at="{start:.1f}"><span class="mk">{word}</span>{suf}</span>')
        else:
            spans.append(f'<span class="w" data-at="{start:.1f}">{word}{suf}</span>')
    return f'<div class="doodle" style="font-size:{size}px">' + " ".join(spans) + "</div>"

def fit(text, size, chars):
    n = len(text.replace("*", ""))
    return size if n <= chars else max(round(size * 0.8), round(size * math.sqrt(chars / n)))

def logo(size, oh="#0B0B0C"):
    return (
        f'<div class="logo" style="font-size:{size}px;gap:{size*0.18:.2f}px;letter-spacing:{-size*0.02:.2f}px;'
        f'text-shadow:0 {size*0.06:.2f}px 0 rgba(0,0,0,.25)"><span style="color:{oh}">Oh</span>'
        f'<span class="wow" style="padding:{size*0.04:.2f}px {size*0.2:.2f}px {size*0.08:.2f}px;border-radius:{size*0.22:.2f}px;'
        f'box-shadow:0 {size*0.08:.2f}px 0 rgba(0,0,0,.22)">Wow!</span></div>'
    )

total_n = len(ep["beats"]) + (1 if ep.get("revealIsFact") else 0)
caps, audios = [], []
for i, s in enumerate(segs):
    k = s["kind"]
    cid = "cap-" + (f"beat{s['idx']+1}" if k == "beat" else k)
    if k == "hook":
        inner = (
            f'<div class="pop" data-pop="soft"><div class="kicker">{html.escape(ep.get("kicker") or "Did you know?")}</div></div>'
            + doodle(ep["hook"], fit(ep["hook"], 94, 40))
        )
    elif k == "beat":
        b = ep["beats"][s["idx"]]["text"]
        inner = f'<div class="pop" data-pop="bouncy"><div class="chip">{s["idx"]+1} / {total_n}</div></div>' + doodle(b, fit(b, 78, 56))
    elif k == "reveal":
        chip = f'<div class="pop" data-pop="bouncy"><div class="chip">{total_n} / {total_n}</div></div>' if ep.get("revealIsFact") else ""
        inner = chip + '<div class="stamp-wrap"><div class="stamp">OH WOW!</div></div>' + doodle(ep["reveal"], fit(ep["reveal"], 70, 50), at=14)
    else:
        inner = (
            logo(120)
            + doodle(ep.get("cta") or "Follow for a new *Oh Wow!* every day", 62)
            + f'<div class="handle">{html.escape(ep.get("handle", "@ohwow"))}</div>'
            + (f'<div class="source">Source: {html.escape(ep["source"])}</div>' if ep.get("source") else "")
        )
    caps.append(
        f'      <div id="{cid}" class="clip cap" data-start="{sec(s["frm"])}" data-duration="{sec(s["dur"])}" data-track-index="2" data-track-kind="captions">\n'
        f'        <div class="fade"><div class="caption">{inner}</div></div>\n      </div>'
    )
    src = s["clip"]["src"].split("/")[-1]
    audios.append(
        f'      <audio id="vo-{i}" class="clip" src="assets/audio/{src}" data-start="{sec(s["frm"] + VO_DELAY)}" data-duration="{s["clip"]["seconds"]}" data-track-index="4" data-volume="1"></audio>'
    )
    if k == "reveal" and ep.get("sfx"):
        audios.append(f'      <audio id="sfx-ding" class="clip" src="assets/audio/ding.wav" data-start="{sec(s["frm"])}" data-duration="1.2" data-track-index="5" data-volume="0.45"></audio>')

dur = sec(TOTAL)
page = f"""<!doctype html>
<html lang="en" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>Oh Wow! EP.{ep["number"]} {html.escape(ep["id"])} (3D)</title>
    <script src="lib/gsap.min.js"></script>
    <script>
      // The 3D scene module resolves this once fonts are in and its shaders are compiled.
      window.__hf = window.__hf || {{}};
      window.__hf.buildReady = window.__hf.buildReady || {{}};
      window.__hf.buildReady["snow3d"] = new Promise((r) => (window.__snowReady = r));
    </script>
    <style>
      @font-face {{ font-family: "Mali"; font-weight: 600; src: url("assets/fonts/mali-latin-600-normal.woff2") format("woff2"); }}
      @font-face {{ font-family: "Mali"; font-weight: 700; src: url("assets/fonts/mali-latin-700-normal.woff2") format("woff2"); }}
      @font-face {{ font-family: "Kanit"; font-weight: 800; src: url("assets/fonts/kanit-latin-800-normal.woff2") format("woff2"); }}
      @font-face {{ font-family: "Kanit"; font-weight: 900; src: url("assets/fonts/kanit-latin-900-normal.woff2") format("woff2"); }}
      :root {{ --ink: #0b0b0c; --marker: #ff6b00; --paper: #ffffff; }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #eceae5; }}
      #root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; font-family: "Mali", sans-serif; }}
      .clip {{ position: absolute; inset: 0; }}
      #gl {{ width: 1080px; height: 1920px; display: block; z-index: 0; }}
      #wash {{ z-index: 1; background: linear-gradient(180deg, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.88) 34%, rgba(255,255,255,0) 46%); }}
      .cap {{ z-index: 2; }}
      .fade {{ position: absolute; inset: 0; }}
      .caption {{ position: absolute; top: 270px; left: 80px; right: 110px; height: 500px; display: flex; flex-direction: column;
        justify-content: center; align-items: center; gap: 30px; }}
      .kicker {{ font-weight: 700; font-size: 40px; color: var(--paper); background: var(--ink); padding: 6px 26px; border-radius: 999px; transform: rotate(-3deg); }}
      .chip {{ font-weight: 700; font-size: 44px; color: var(--ink); border: 5px solid var(--ink); background: var(--marker); padding: 2px 24px; border-radius: 999px; transform: rotate(4deg); }}
      .doodle {{ font-weight: 700; line-height: 1.28; color: var(--ink); text-align: center; }}
      .w {{ display: inline-block; }}
      .w.hl {{ display: inline; }}
      .mk {{ background-image: linear-gradient(var(--marker), var(--marker)); background-repeat: no-repeat; background-size: 0% 42%;
        background-position: 0 88%; -webkit-box-decoration-break: clone; box-decoration-break: clone; padding: 0 0.08em; }}
      .stamp {{ font-weight: 700; font-size: 150px; line-height: 1; color: var(--marker); -webkit-text-stroke: 6px var(--ink);
        paint-order: stroke fill; white-space: nowrap; transform: rotate(-6deg); }}
      .logo {{ font-family: "Kanit", sans-serif; font-weight: 900; line-height: 1; display: flex; align-items: baseline; white-space: nowrap; }}
      .logo .wow {{ color: var(--ink); background: var(--marker); transform: rotate(-4deg); display: inline-block; text-shadow: none; }}
      .handle {{ font-weight: 700; font-size: 40px; color: var(--ink); }}
      .source {{ font-weight: 600; font-size: 26px; color: #52525b; text-align: center; }}
      #brand {{ z-index: 3; }}
      #brand .chipwrap {{ position: absolute; top: 150px; left: 80px; }}
      #brand .bar {{ position: absolute; top: 70px; left: 80px; right: 80px; height: 12px; border-radius: 6px; background: #e4e4e7; overflow: hidden; }}
      #brand .fill {{ width: 100%; height: 100%; border-radius: 6px; background: var(--marker); transform-origin: 0 50%; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{dur}" data-width="1080" data-height="1920">
      <canvas id="gl" class="clip" width="1080" height="1920" data-start="0" data-duration="{dur}" data-track-index="0" data-track-kind="graphics"></canvas>
      <div id="wash" class="clip" data-start="0" data-duration="{dur}" data-track-index="1" data-track-kind="graphics"></div>
{chr(10).join(caps)}
      <div id="brand" class="clip" data-start="0" data-duration="{dur}" data-track-index="3" data-track-kind="graphics">
        <div class="chipwrap">{logo(52)}</div>
        <div class="bar"><div class="fill"></div></div>
      </div>
{chr(10).join(audios)}
    </div>
    <script src="assets/snow3d.bundle.js"></script>
    <script>
      // Caption motion: every tween sits at an absolute time derived from the clip's data-start (OhWow3D.tsx timing).
      const F = 1 / {FPS};
      const tl = gsap.timeline({{ paused: true }});
      document.querySelectorAll(".cap").forEach((cap) => {{
        const t0 = parseFloat(cap.dataset.start);
        const d = parseFloat(cap.dataset.duration);
        const fade = cap.querySelector(".fade");
        tl.fromTo(fade, {{ opacity: 0 }}, {{ opacity: 1, duration: 6 * F, ease: "none" }}, t0);
        tl.fromTo(fade, {{ opacity: 1 }}, {{ opacity: 0, duration: 6 * F, ease: "none", immediateRender: false }}, t0 + d - 6 * F);
        cap.querySelectorAll(".pop").forEach((p) => {{
          tl.fromTo(p, {{ scale: 0 }}, {{ scale: 1, duration: 0.8, ease: p.dataset.pop === "soft" ? "back.out(1.3)" : "back.out(2)" }}, t0);
        }});
        const stamp = cap.querySelector(".stamp-wrap");
        if (stamp) {{
          tl.fromTo(stamp, {{ scale: 2.4 }}, {{ scale: 1, duration: 0.75, ease: "back.out(2.6)" }}, t0);
          tl.fromTo(stamp, {{ opacity: 0 }}, {{ opacity: 1, duration: 4 * F, ease: "none" }}, t0);
        }}
        cap.querySelectorAll(".w").forEach((w) => {{
          const at = t0 + parseFloat(w.dataset.at) * F;
          if (w.classList.contains("hl")) {{
            tl.fromTo(w, {{ opacity: 0 }}, {{ opacity: 1, duration: 5 * F, ease: "none" }}, at);
            tl.fromTo(w.querySelector(".mk"), {{ backgroundSize: "0% 42%" }}, {{ backgroundSize: "100% 42%", duration: 10 * F, ease: "none" }}, at + 3 * F);
          }} else {{
            tl.fromTo(w, {{ opacity: 0, y: 14, rotation: -4 }}, {{ opacity: 1, y: 0, rotation: 0, duration: 5 * F, ease: "none" }}, at);
          }}
        }});
      }});
      tl.fromTo("#brand .fill", {{ scaleX: 0 }}, {{ scaleX: 1, duration: {(TOTAL - 1) / FPS:.4f}, ease: "none" }}, 0);
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
"""
open(out_path, "w").write(page)
print("segments", [(s["kind"], s["frm"], s["dur"]) for s in segs], "total", TOTAL)
