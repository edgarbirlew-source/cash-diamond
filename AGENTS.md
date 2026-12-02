# AGENTS.md — Cash Diamond
Cash Diamond Baseball: cartoon baseball game by BIRCO, Inc. Installable PWA (single-file game) with Android/iOS store builds. Repo is PUBLIC: no secrets.

## Stack / deploy
- `index.html` is the whole game; `manifest.webmanifest`, `sw.js` (offline), `icons/`, `privacy.html`, `app/` (store wrapper), `birco/` (shared BIRCO module), `_src/build.py`.
- Ship a new version: save the artifact HTML, run `python3 _src/build.py <file.html> <version>` in a work folder, copy `dist/` into the repo, commit, push. Bump the service-worker version.
- Hosting: Vercel (`vercel.json`: `sw.js` no-cache; everything revalidates) and GitHub Pages (`.nojekyll`).

## Rules
- Ads are child-safe AdMob only (real BIRCO AdMob app + rewarded unit IDs); Full Game purchase removes ads.
- "More from BIRCO" shared module stays in every release.
- Art direction: 90s cartoon.

## Hard constraints (BIRCO-wide, set by Edgar)
- Master rulebook: BIRCO Rules of Engagement, Drive file rules_of_engagement.md in the BIRCO shared drive (newest version governs).
- AI calls use Sonnet or Haiku only; never Opus or Fable. Each app uses its own Anthropic key.
- No secrets in git; env var NAMES only. Drive work goes through the BIRCO shared drive only.
- New coding task = new branch from latest remote default branch; keep diffs to the job; never force-push.
- Heads merge and deploy their own PRs in order and keep a rollback (Edgar, 2026-11-26).
