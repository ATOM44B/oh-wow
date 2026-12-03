# Oh Wow! — project notes for Claude

A Remotion (React) project that turns short JSON scripts into 9:16 videos for TikTok, Instagram Reels
and YouTube Shorts. The page is called **Oh Wow!**: everyday-life facts people never knew.

- To make or edit an episode, follow `.claude/skills/oh-wow-episode/SKILL.md`.
- For Remotion questions, use the official Remotion Agent Skills (`/remotion-best-practices`).
  If they are missing, install them with `npm run skills` (`npx remotion skills add`).
- Episodes: `src/episodes/NNN-id.json`, auto-discovered, validated by `src/schema.ts`.
- Template: `src/OhWow.tsx` → scenes in `src/scenes/Scenes.tsx`; colors and safe zones in `src/theme.ts`;
  timing in `src/timing.ts`.
- Facts must be verified with a reliable source before they go in an episode.
- Keep text clear of the bottom ~420px and right ~150px of the 1080×1920 frame (platform UI).
- Run `npm run lint` after code changes. Render with `npm run render -- <id>`.
- Don't commit anything in `out/`.
