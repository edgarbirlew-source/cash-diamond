# AGENTS.md — Cash Diamond
Cash Diamond Baseball: cartoon baseball game by BIRCO, Inc. Installable PWA (single-file game) with Android/iOS store builds. Repo is PUBLIC: no secrets.

## Stack / deploy
- `index.html` is the whole game; `manifest.webmanifest`, `sw.js` (offline), `icons/`, `privacy.html`, `app/` (store wrapper), `birco/` (shared BIRCO module), `_src/build.py`.
- Ship a new version: save the artifact HTML, run `python3 _src/build.py <file.html> <version>` in a work folder, copy `dist/` into the repo, commit, push. Bump the service-worker version.
- Hosting: Vercel (`vercel.json`: `sw.js` no-cache; everything revalidates) and GitHub Pages (`.nojekyll`).

## Rules
- Ads (BIRCO banner directive 2026-12-12): ONE child-safe AdMob bottom banner, store apps only, on the title menu and end-of-game results bar only. No video/interstitial/rewarded/app-open ads, no AdSense on web. Switch: CD_ADS=on at build; AdMob ids only from secrets ADMOB_ANDROID_APP_ID, ADMOB_IOS_APP_ID, ADMOB_ANDROID_BANNER, ADMOB_IOS_BANNER (app/ads-apply.mjs). Full Game bought before app/ads.config.json pastBuyersBefore stays ad-free; later buyers keep the banner. `node _src/test-ads.mjs` must pass before ads go on.
- "More from BIRCO" shared module stays in every release.
- Art direction: 90s cartoon.

## Hard constraints (BIRCO-wide, set by Edgar)
- Master rulebook: BIRCO Rules of Engagement, Drive file rules_of_engagement.md in the BIRCO shared drive (newest version governs).
- AI calls use Sonnet or Haiku only; never Opus or Fable. Each app uses its own Anthropic key.
- No secrets in git; env var NAMES only. Drive work goes through the BIRCO shared drive only.
- New coding task = new branch from latest remote default branch; keep diffs to the job; never force-push.
- Heads merge and deploy their own PRs in order and keep a rollback (Edgar, 2026-11-26).

## Deployment & Railway
- Host: NOT Railway. Static PWA; `vercel.json` sets cache headers and `.nojekyll` exists for GitHub Pages. Which host serves production is not defined in the repo; confirm before assuming.
- Ship: `python3 _src/build.py <file.html> <version>`, copy `dist/` into the repo, commit, push. No `railway.json`, Dockerfile or Procfile.
- Env var names: none.
- AI agents: after pushing, check deploy status via the host's CLI/API or GitHub commit checks; never invent deployment settings not listed here.

## HashMemory
HASHMEMORY LIVE. You have the HashMemory IQ connector (tools: recall, remember, stats).
On EVERY task:
1. Call recall first with key phrases only (nouns, verbs, file names, function names, project name).
2. Work from the slice it returns + the last 2 exchanges + my new message. Open a file only if the slice names it. If recall finds nothing, read only that project's AGENTS.md and STATUS.md. Never scan whole repos or re-read old history.
3. Do the work.
4. Call remember once per finished task or decision: one fact, exact file names, function names and numbers, kind = decision/fix/rule/issue/handoff/result, project = the project name. Write "failed", "rejected" or "never" instead of "did not".
5. Cite episode ids (like #12) when you rely on memory.
Never store secrets, keys, tokens, passwords, raw tool output or whole files.
If the connector is down, retry once, then work from AGENTS.md and STATUS.md and say "GATEWAY DOWN".
