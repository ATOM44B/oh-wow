# Oh Wow! 😮

**Everyday things you never knew**, as 9:16 shorts for TikTok, Instagram Reels and YouTube Shorts.

Each episode is a small JSON file. A [Remotion](https://www.remotion.dev) template turns it into an
animated video with kinetic text, emoji, an **OH WOW!** reveal, sound effects and a follow outro.
It works in English and Thai.

```
hook (2–4s) → 3 beats (~3s each) → OH WOW! reveal → follow outro   ≈ 20–26 seconds
```

## Quick start

```bash
git clone https://github.com/ATOM44B/oh-wow.git
cd oh-wow
npm install
npm run dev          # opens Remotion Studio: preview and edit live
```

Render a video:

```bash
npm run render -- fuel-door-arrow               # → out/fuel-door-arrow.mp4
npm run render -- fuel-door-arrow --thumbnail   # + out/fuel-door-arrow.png cover
npm run render:all                              # every episode
```

## Make episodes with Claude (Remotion Agent Skills)

This repo is set up for [Claude Code](https://claude.com/claude-code):

1. Install Remotion's official Agent Skills (once):
   ```bash
   npm run skills        # same as: npx remotion skills add
   ```
2. Start Claude in the repo folder and ask, for example:
   > Make a new Oh Wow! episode about why airplane windows are round.
   > Make 5 Oh Wow! episodes about things in the kitchen, then render them.
   > Make a Thai version of episode 3.

Claude follows the project skill in [`.claude/skills/oh-wow-episode`](.claude/skills/oh-wow-episode/SKILL.md):
it checks the fact against a reliable source, writes the script to the house style, creates the JSON and renders it.

## Make episodes by hand

```bash
npm run new -- why-airplane-windows-are-round      # English template
npm run new -- why-airplane-windows-are-round th   # Thai template
```

Then edit the new file in `src/episodes/`:

```json
{
  "id": "fuel-door-arrow",
  "number": 1,
  "language": "en",
  "theme": "ocean",
  "kicker": "Did you know?",
  "hook": "Your fuel gauge has a *secret arrow*",
  "emoji": "⛽",
  "beats": [
    { "text": "Look next to the little *pump icon* on your fuel gauge.", "emoji": "🔍" },
    { "text": "See a tiny *triangle*? It points left or right.", "emoji": "◀️" },
    { "text": "That's the side your *fuel door* is on.", "emoji": "🚗" }
  ],
  "reveal": "No more guessing at the gas station — even in a *rental car*!",
  "source": "Standard dashboard design on most modern cars",
  "caption": "The tiny arrow on your fuel gauge... #ohwow #didyouknow"
}
```

- Wrap words in `*asterisks*` to highlight them.
- Video length adjusts to the amount of text. Override a beat with `"seconds": 4`.
- Themes: `brand` (the official black, white and orange look, and the default), plus `sunset`, `ocean`, `lime`, `grape`, `candy`. Or set `"accent": "#00FFAA"`.
- `"revealIsFact": true` counts the reveal as the last numbered fact ("5 / 5").
- Use `":brick:"` as the emoji for a drawn toy-brick icon.
- Optional fields: `music` (a file in `public/`, e.g. `"music/track.mp3"`), `musicVolume`,
  `voiceover` (e.g. `"voiceover/001.mp3"`), `sfx` (built-in pop/whoosh/ding, on by default), `handle`, `cta`.

## Doodle style (stick-figure explainer)

Set `"style": "doodle"` on an episode for a hand-drawn look: black ink on white paper, orange marker highlights,
lines that draw themselves and wobble like real pen strokes, and a stick-figure presenter who thinks, points,
gets shocked and waves. Pick a drawing for each scene from `src/doodle/props.tsx`:

```json
"style": "doodle",
"doodles": { "hook": "car", "beats": ["gauge-pump", "gauge-arrow", "car-door"], "reveal": "pump" }
```

New drawings are added to `src/doodle/props.tsx` (SVG paths in a 520 × 520 box).

## Narration (AI voiceover)

Episodes can have a spoken voiceover made with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx),
a free text-to-speech model that runs on your own computer. Each scene stretches to fit its line.

```bash
pip install kokoro-onnx soundfile     # once (needs Python 3.10+ and ffmpeg)
npm run voice -- lego-six-bricks      # generates public/voiceover/lego-six-bricks/*.mp3
npm run render -- lego-six-bricks
```

Add a `narration` block to the episode. The spoken lines can be chattier than the on-screen text:

```json
"narration": {
  "voice": "am_michael:0.6+am_puck:0.4",
  "speed": 1.12,
  "lines": {
    "hook": "Quick question! How many ways can you snap together just six LEGO bricks?",
    "beats": ["...one line per beat..."],
    "reveal": "...",
    "outro": "Follow Oh Wow for a new one every day!"
  }
}
```

- The default voice blends a warm male voice (`am_michael`) with an upbeat one (`am_puck`).
  Try others with `npm run voice -- <id> --voice am_fenrir` (also `am_adam`, `am_onyx`, `bm_george`, …).
- Write numbers as words ("nineteen fifty-eight") so they're read naturally.
- Kokoro has no Thai voice. For Thai (or to use your own voice in any language), record one short file per scene
  and put them in `public/voiceover/<id>/raw/` named `00-hook`, `01-beat1`, `02-beat2`, …, then the reveal and outro
  (any audio format: `.m4a` from a phone works). Then run `npm run voice -- <id> --import`.
  Silence at the start and end is trimmed and the loudness is evened out automatically.
- The first run downloads the model (~350 MB) into `.tts/`. That folder isn't committed.

## Render in the cloud (no computer needed)

The GitHub Action in [`.github/workflows/render.yml`](.github/workflows/render.yml):

- **Runs on its own** whenever you push a new or changed episode file to `main`.
- **Manual run:** GitHub → **Actions** → **Render videos** → **Run workflow** → enter an id or `all`.

Download the MP4s and covers from the finished run's **Artifacts**. You can do this from the GitHub mobile site.

## Episodes included

| # | id | Fact |
|---|---|---|
| 1 | `fuel-door-arrow` | The arrow on the fuel gauge shows which side the fuel door is on |
| 2 | `jeans-watch-pocket` | The tiny jeans pocket was made for pocket watches |
| 3 | `pen-cap-hole` | The hole in a pen cap lets air through if it's swallowed |
| 4 | `onion-tears` | Why onions make you cry, and how to cry less |
| 5 | `fuel-door-arrow-th` | Thai version of #1 |
| 6 | `lego-six-bricks` | Six LEGO bricks combine 915,103,765 ways (with narration) |
| 7 | `buffett-secret` | About 99% of Warren Buffett's fortune came after age 50 (with narration) |
| 8 | `japan-five-facts` | 5 facts about Japan (brand theme, narrated) |
| 9 | `bmw-five-facts` | 5 BMW facts, ending with the logo myth (brand theme, narrated) |
| 10 | `toyota-five-facts` | 5 Toyota facts, ending with the lucky 8 strokes (doodle, narrated) |

## Project layout

```
src/
  episodes/          ← one JSON per episode (auto-discovered)
  OhWow.tsx          ← the video template (timeline + audio)
  scenes/Scenes.tsx  ← hook, beat, reveal, outro scenes
  components/        ← background, logo, kinetic text, emoji, progress bar
  theme.ts           ← color themes + TikTok/Reels safe zones
  timing.ts          ← reading-speed based timing
  schema.ts          ← episode format (validated with zod)
  Thumbnail.tsx      ← cover image
public/sfx/          ← built-in sound effects (made with scripts/make-sfx.sh)
scripts/             ← render + new-episode helpers
```

## Posting tips

- Upload the PNG as the cover, and use the episode's `caption` field as the post text.
- Add trending audio inside TikTok/Instagram rather than baking music in, since licensed tracks in the app are cleared for use there.
- Text stays clear of the bottom ~420px and right ~150px so the like/comment buttons never cover it.

## Notes

- Fonts (Kanit, Latin + Thai) are bundled from npm, so renders work offline.
- Emoji use the system emoji font: Apple emoji on a Mac, Noto Color Emoji on Linux.
- Remotion is free for individuals and small companies. Larger companies need a company license; see [remotion.dev/license](https://www.remotion.dev/license).
