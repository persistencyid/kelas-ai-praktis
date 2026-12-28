<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project Skills & Quality Standards

Proyek ini menggunakan 3 skill aktif yang terpasang di `.agents/skills/`:
1. **`/humanizer`** (`.agents/skills/humanizer/SKILL.md`): Seluruh teks UI berbahasa Indonesia alami, lugas, dan hangat. Dilarang memakai em-dash (`—`) atau en-dash (`–`) di prosa, kurangi rule-of-three klise, dan hindari nada promosi berlebihan.
2. **`/taste-skill`** (`.agents/skills/design-taste-frontend/SKILL.md`): Patuhi batas eyebrow (maks 1 per 3 section), rasionalkan middle-dot (`·`), hindari 3 kartu fitur seragam, jaga Hero tetap ringkas (H1 maks 2 baris desktop, subtext maks 20 kata), seragamkan label CTA primer, dan dukung Light + Dark Mode.
3. **`/impeccable`** (`.agents/skills/impeccable/SKILL.md`): Ikuti `PRODUCT.md` dan `DESIGN.md`, jaga 0 temuan pada `impeccable detect --json src` (tanpa grid-line dekoratif), dan verifikasi visual desktop + mobile pada Light dan Dark Mode.
