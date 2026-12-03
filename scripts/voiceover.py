#!/usr/bin/env python3
"""
Generate narration for an Oh Wow! episode with Kokoro TTS (runs locally, free).

    npm run voice -- lego-six-bricks
    npm run voice -- lego-six-bricks --voice am_fenrir --speed 1.15

Reads `narration.lines` from src/episodes/*-<id>.json, writes one MP3 per scene to
public/voiceover/<id>/, and saves the clip list + durations back into the episode file.
The video then stretches each scene to fit its line.

Setup (once):  pip install kokoro-onnx soundfile
Model files (~350 MB) download to .tts/ on first run.
Voices: am_michael, am_puck, am_fenrir, am_adam, am_echo, am_eric, am_liam, am_onyx,
        bm_george, bm_lewis, bm_daniel, bm_fable … Blend with "am_michael:0.6+am_puck:0.4".
"""
import argparse
import glob
import json
import os
import subprocess
import sys
import tempfile
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(ROOT, ".tts")
BASE_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
FILES = ["kokoro-v1.0.onnx", "voices-v1.0.bin"]

# Gentle broadcast polish: trim rumble, add presence, even out loudness.
FILTER = (
    "highpass=f=70,"
    "equalizer=f=180:t=q:w=1:g=2,"
    "equalizer=f=3500:t=q:w=1.2:g=3,"
    "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,"
    "loudnorm=I=-15:TP=-1.5:LRA=7"
)


def ensure_model():
    os.makedirs(MODEL_DIR, exist_ok=True)
    for name in FILES:
        path = os.path.join(MODEL_DIR, name)
        if not os.path.exists(path):
            print(f"Downloading {name} …")
            urllib.request.urlretrieve(BASE_URL + name, path)
    return [os.path.join(MODEL_DIR, n) for n in FILES]


def resolve_voice(kokoro, spec):
    """'am_michael' or 'am_michael:0.6+am_puck:0.4' → voice style."""
    if "+" not in spec and ":" not in spec:
        return spec
    style = None
    for part in spec.split("+"):
        name, _, weight = part.partition(":")
        vec = kokoro.get_voice_style(name.strip()) * float(weight or 1)
        style = vec if style is None else style + vec
    return style


def find_episode(ep_id):
    matches = [
        p for p in glob.glob(os.path.join(ROOT, "src", "episodes", "*.json"))
        if json.load(open(p, encoding="utf-8")).get("id") == ep_id
    ]
    if not matches:
        sys.exit(f"No episode with id '{ep_id}' in src/episodes/")
    return matches[0]


def duration(path):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]
    )
    return round(float(out), 3)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("--voice")
    ap.add_argument("--speed", type=float)
    args = ap.parse_args()

    from kokoro_onnx import Kokoro
    import soundfile as sf

    path = find_episode(args.id)
    ep = json.load(open(path, encoding="utf-8"))
    nar = ep.get("narration")
    if not nar or "lines" not in nar:
        sys.exit("Add a \"narration\": {\"lines\": {...}} block to the episode first.")

    voice_spec = args.voice or nar.get("voice") or "am_michael:0.6+am_puck:0.4"
    speed = args.speed or nar.get("speed") or 1.1
    lines = nar["lines"]
    if len(lines["beats"]) != len(ep["beats"]):
        sys.exit(f"narration.lines.beats has {len(lines['beats'])} lines but the episode has {len(ep['beats'])} beats.")

    outro_default = "กดติดตาม Oh Wow ไว้ มีเรื่องใหม่ทุกวัน!" if ep.get("language") == "th" else "Follow Oh Wow for a new one every day!"
    script = [("hook", lines["hook"])]
    script += [(f"beat{i + 1}", t) for i, t in enumerate(lines["beats"])]
    script += [("reveal", lines["reveal"]), ("outro", lines.get("outro") or outro_default)]

    if ep.get("language") == "th":
        print("Note: Kokoro has no Thai voice. Record Thai narration yourself and use the \"voiceover\" field.")
        sys.exit(1)

    model, voices = ensure_model()
    kokoro = Kokoro(model, voices)
    voice = resolve_voice(kokoro, voice_spec)

    out_dir = os.path.join(ROOT, "public", "voiceover", ep["id"])
    os.makedirs(out_dir, exist_ok=True)
    clips = []
    for i, (name, text) in enumerate(script):
        samples, sr = kokoro.create(text, voice=voice, speed=speed, lang="en-us")
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            sf.write(tmp.name, samples, sr)
        rel = f"voiceover/{ep['id']}/{i:02d}-{name}.mp3"
        dest = os.path.join(ROOT, "public", rel)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", tmp.name,
             # trim leading/trailing silence, then polish
             "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                    "silenceremove=start_periods=1:start_threshold=-45dB,areverse," + FILTER,
             "-ar", "44100", "-ac", "2", "-b:a", "192k", dest],
            check=True,
        )
        os.unlink(tmp.name)
        secs = duration(dest)
        clips.append({"src": rel, "seconds": secs})
        print(f"  {name:8s} {secs:5.2f}s  {text}")

    nar["voice"], nar["speed"], nar["clips"] = voice_spec, speed, clips
    with open(path, "w", encoding="utf-8") as f:
        json.dump(ep, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"\n✅ Narration saved. Total voice: {sum(c['seconds'] for c in clips):.1f}s → {os.path.relpath(path, ROOT)}")


if __name__ == "__main__":
    main()
