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

## Store submissions (Edgar 2026-12-27)
There is already an App Store Submissions head. Do not submit to any store yourself. When your app is ready, write "READY FOR STORE SUBMISSION" at the top of your STATUS.md. The submissions head takes over from there.

## Art and model assets (Edgar 2026-12-27)
1. Before rendering or building any character or model asset, check edgarbirlew-source/birco-modelforge and reuse what fits. Never edit ModelForge from another project.
2. Render imagery with Birco Post first. Use OpenArt only if Birco Post fails.
3. Existing spending-approval rules still apply to paid renders.
