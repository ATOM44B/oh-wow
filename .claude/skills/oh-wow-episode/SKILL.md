---
name: oh-wow-episode
description: Create, edit or render an "Oh Wow!" short-video episode (daily-life facts people never knew) in this Remotion repo. Use when asked for a new Oh Wow! episode, video, fact, Reel or TikTok, a batch of episodes, or a Thai version of one.
---

# Making an Oh Wow! episode

Every episode is one JSON file in `src/episodes/`. The template (`src/OhWow.tsx`) turns it into a
9:16 video: **hook → 2–4 beats → "OH WOW!" reveal → follow outro**. Video length is calculated
from the text, so you never set frames by hand.

## 1. Pick and verify the fact

- It must be about **everyday life**: objects, food, the body, homes, cars, phones, language, money, travel.
- **Search the web and confirm it with at least one reliable source** (manufacturer, standards body,
  university, encyclopedia, major news outlet) before writing. Myths that "everyone knows" are often
  false (e.g. "we only use 10% of our brain"); don't use those as facts.
- Put the short source name in `"source"`. If you can't verify it, pick a different fact and tell the user.
- No medical, financial or legal advice framed as fact.

## 2. Write the script

| Field | Rule |
|---|---|
| `hook` | ≤ 10 words. Creates a curiosity gap. Highlight the twist with `*asterisks*`. |
| `beats` | 2–4 beats, each **one sentence, ≤ 14 words**, one `*highlight*` per beat, an emoji each. |
| `reveal` | The payoff, ≤ 14 words. It should make someone say "oh wow". |
| `emoji` | One emoji that shows the object. |
| `kicker` | "Did you know?", "Ever wondered?", "Wait, what?" (Thai: "รู้หรือไม่?"). |
| `caption` | Post text: one-line teaser, then 4–6 hashtags, always including `#ohwow`. |

- Highlights must not be longer than about 3 words, and no single word over ~14 characters
  (long words overflow the card).
- Use plain everyday language that a 12-year-old understands.
- `theme`: use `brand` (black, white and orange, the page's official look). The colourful themes (`sunset`, `ocean`, `lime`, `grape`, `candy`) are only for special series.
- `number`: next free number. `id`: lowercase-dashes, matching the filename `NNN-id.json`.

### Thai episodes
Set `"language": "th"`, write the text in Thai, and use the id suffix `-th`. Thai lines may run
without spaces. Keep each beat short (≤ ~40 Thai characters). The outro and CTA switch to Thai automatically.

## 3. Create the file

```bash
npm run new -- <id>        # or: npm run new -- <id> th
```
Then fill in the generated JSON. Validation runs on load against `src/schema.ts`; fix any error it shows.

## 4. Narration (if asked for a voiceover)

Add a `narration` block (see README). One spoken line per scene: hook, each beat, reveal, outro.
Spoken lines can be chattier than on-screen text but must say the same facts. Spell numbers as words.
Then run `npm run voice -- <id>` (needs `pip install kokoro-onnx soundfile`). It fills in `narration.clips`
and the scenes stretch to fit. Aim for under ~40 seconds of total voice. Default voice:
`am_michael:0.6+am_puck:0.4` at speed 1.1. English only; Thai needs a recorded `voiceover` file.

## 5. Check and render

```bash
npm run lint                         # type check
npx remotion still src/index.ts <id> out/check.png --frame=60   # quick visual check
npm run render -- <id> --thumbnail   # out/<id>.mp4 + out/<id>.png cover
```
Look at the still (and a frame from the reveal) before calling it done: text must fit inside the
white card and stay clear of the bottom ~420px and right ~150px (TikTok/Reels buttons).

## Changing the look

Template code lives in `src/` (`scenes/Scenes.tsx`, `components/`, `theme.ts`). For Remotion API questions,
use the official Remotion skills (`/remotion-best-practices`) if installed (`npm run skills`).
Keep everything frame-driven (`useCurrentFrame`, `interpolate`, `spring`): never CSS transitions or `setTimeout`.

## 3D version (optional)

Some episodes also get a 3D cut. Add `"scene3d": "<key>"` to the episode JSON and a matching scene in
`src/three/` (registered in `SCENES` in `src/three/OhWow3D.tsx`). That adds an `<id>-3d` composition that
reuses the same captions, narration and timing. Drive every animation from `useCurrentFrame()` (never `useFrame`).

```bash
npx remotion still src/index.ts <id>-3d out/check3d.png --frame=200 --gl=swangle    # quick look
npx remotion render src/index.ts <id>-3d out/3d/<id>.mp4 --gl=swangle --concurrency=1
python3 scripts/check-frames.py out/3d/<id>.mp4   # must report "bad: 0"
```

Render 3D with `--concurrency=1`: on this GPU-less machine, two WebGL workers produce scattered broken
(tiled) frames, which `scripts/check-frames.py` detects.
