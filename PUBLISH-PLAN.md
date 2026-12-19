# AETHERBOUND: Infernal Ascension — Local Publish Preparation Plan

> **STATUS: GATE 3 PUBLIC REPO (`https://github.com/roxy4798/aetherbound`), GATE 4 LIVE GITHUB PAGES DEMO (`https://roxy4798.github.io/aetherbound/`, `0` console/page errors), AND GATE 3B RELEASE (`v1.0.0-submission`) COMPLETE. HUMAN VERDICT (GATE 2), VIDEO (GATE 5) & DEVPOST SUBMIT (GATE 6) STILL PENDING.**
> Local archive `C:\AETHERBOUND` remains untouched (`0` remotes, zero Git history rewrite). Zero video recorded/uploaded, zero Devpost submission, zero paid tools or extra cost. Every remaining external gate requires separate, explicit owner approval.

---

## 1. Verified Local Baseline & Git Readiness Audit

Verified locally from `C:\AETHERBOUND` on 2026-12-19 (read-only Git config and filesystem inspection; zero network calls):

| Check | Verified Local Value | Readiness / Risk Note |
|---|---|---|
| Active branch | `junie/competition-readiness` | Clean working tree (`0` dirty files). |
| Baseline commit | `cb570bbda46c70e891399f16a04a017ba329b028` | Matches expected state (`11` local branches, `17` tags preserved). |
| Canonical single-file HTML | `AETHERBOUND.html` — **11,215,618 bytes** (`10.70 MiB`) | Deterministic SHA-256 `b0ff4b55933699e537fc6e853aa65515f3571c435942116b55c9678a3c684ffd` (`+1,308` bytes vs. `6639a210` solely for inline SVG data-URI favicon in `src/page.html`; zero visual/audio/gameplay change; `0` console/page/404 errors on live Pages). |
| Local Git remotes (`git remote -v`) | **None (`0` remotes configured)** | Local `.git/config` contains only 6 default core settings. Neither `roxy4798/cloud9-event-mini-game` nor `rakairsan47/AETHERBOUND` is configured locally. |
| Git authorship & email exposure | Local/global `user.name`: `roxy4798`; `user.email`: personal `@gmail.com` (redacted). `HEAD` (`27` commits): `15` personal-email commits (`roxy4798`) + `12` `@localhost` (`Codex`). All refs (`30` commits): `15` personal-email + `15` `@localhost`. **`0` noreply commits.** | **PRIVACY BLOCKER** if existing commit history is pushed publicly as-is. |
| Tracked repo & `.git` size | `2,107` tracked files (`1,792.30 MiB` working tree); `.git` pack **`2.58 GiB`** (`3,105` packed objects + `31.15 MiB` loose). `qa/` alone is `1,606.04 MiB` (`89.6%`); archived `v1`–`v8` total `139.92 MiB`. | **HARD GITHUB BLOCKER** for pushing full existing history: `.git` pack (`2.58 GiB`) exceeds GitHub's `2 GiB` single-push pack ceiling. |
| Large files (`>50 MiB` / `>100 MiB`) | **1 file exceeds GitHub's `100 MiB` hard rejection limit:** `qa/v6-gameplay.mp4` (**`102.96 MiB`** / `107,956,558` bytes, present in both working tree and history). **5 tracked files / 9 historical blobs exceed `50 MiB`:** `qa/v6-gameplay.mp4` (`102.96 MiB`), `qa/v7-gameplay.mp4` (`82.99 MiB`), `qa/flight.mp4` (`77.75` / `85.93 MiB`), `qa/v8-gameplay.mp4` (`78.66 MiB`), `v4/flight.mp4` (`72.82 MiB`), `qa/wings/final/booth/session.webm` (`60.48 MiB`). | **HARD GITHUB BLOCKER:** Direct `git push` of full local history will be rejected by GitHub (`>100 MiB` blob) unless heavy archive videos are excluded via a clean public export. |
| `.gitignore` | Excludes `node_modules/`, `tools/`, `blender/_tex/`, `qa/temp*`, `qa/reference.jpg`, `__pycache__/`, `*.blend1`, and intermediate Playwright capture logs/streams. | Clean for development; public export will also exclude legacy `v1`–`v8` archives and bulky historical `qa/*.mp4`/`*.webm` captures. |
| Tracked secrets / privacy scan | `0` secret tokens, `0` credential assignments, `0` emails, `0` OS usernames/hostnames, `0` AppData/brain paths, `0` private IPs in all tracked files & `AETHERBOUND.html`. | Clean. Non-secret local path mentions exist only in historical archive logs/receipts (see Section 3 exclusions). |
| `.junie/` evidence | `.junie/guidelines.md` (`735` bytes) — clean, zero secrets/tokens/PII. | Safe and ready to include in public repository alongside `qa/junie-*.cjs` and `AI-WORKFLOW-LOG.md`. |
| GitHub `LICENSE` detection readiness | Root [LICENSE](LICENSE) (`202` lines, verbatim official Apache-2.0 text with `Copyright 2026 Raka Irsan Pratama`), [NOTICE](NOTICE), `package.json` `"license": "Apache-2.0"`, full verbatim SIL OFL 1.1 text in [fonts/LICENSES.txt](fonts/LICENSES.txt), and all notices embedded in `AETHERBOUND.html`. | **Ready** for automatic GitHub Licensee `Apache-2.0` detection. |
| Core docs verified | [README.md](README.md), [SUBMISSION-DRAFT.md](SUBMISSION-DRAFT.md), [AI_SHOWCASE.md](AI_SHOWCASE.md), [COMPETITION-PACKAGE.md](COMPETITION-PACKAGE.md), [COMPETITION-SCORING.md](COMPETITION-SCORING.md), [AI-WORKFLOW-LOG.md](AI-WORKFLOW-LOG.md), [AI-SKILLS-REGISTRY.md](AI-SKILLS-REGISTRY.md), [ASSETS.md](ASSETS.md), [QA.md](QA.md). | All present, `0` broken links across all 9 markdown files. |

---

## 2. Historical Commit Author Email & Repo-Size Options (Safe Analysis — No Rewrite Executed)

**Constraint:** Do NOT rewrite `C:\AETHERBOUND` history. Preserve all `11` local branches, `17` tags, `v1`–`v8` checkpoints, and full `2.58 GiB` archive untouched on local disk.

| Option | Description | Pros | Cons / Risks | Verdict |
|---|---|---|---|---|
| **Option 1: Push Existing History As-Is** | Add a GitHub remote to `C:\AETHERBOUND` and push `junie/competition-readiness` with all `27` commits intact. | Preserves raw local commit graph on GitHub without exporting. | **Fails GitHub hard limits:** `qa/v6-gameplay.mp4` (`102.96 MiB`) exceeds GitHub's `100 MiB` hard rejection cap and `.git` pack (`2.58 GiB`) exceeds the `2 GiB` push cap. Permanently publishes personal Gmail across `15` commits (even if later force-pushed, GitHub caches/scrapes public commit emails). | **DO NOT USE** |
| **Option 2: Clean Public Export / Squashed Public Repo (RECOMMENDED)** | Leave `C:\AETHERBOUND` 100% untouched. Copy only the verified clean public file set (`222` files including manifest/checksums, **`64.87 MiB`**, largest file `AETHERBOUND.html` `10.69 MiB`) into a separate export folder (`C:\AETHERBOUND-public-export`), initialize a fresh Git repo configured with owner's GitHub `@users.noreply.github.com` email, and make a clean initial public commit on `main`. Include `.junie/guidelines.md`, all `qa/junie-*.cjs` files, `AI-WORKFLOW-LOG.md`, `AI_SHOWCASE.md`, `SUBMISSION-DRAFT.md`, and an optional redacted local commit ledger (`LOCAL-GIT-LOG.txt` with commit hashes, dates, subjects, and stripped emails). | Solves **both** privacy (zero personal Gmail exposed) and GitHub size limits (`64.87 MiB` total, `10.69 MiB` max file, instant clone/Pages deploy) with **zero history rewrite** to `C:\AETHERBOUND`. Preserves 100% honest separate Owner / Junie / Codex / Antigravity / Muse attribution and exact local commit SHAs in docs. | Public GitHub commit graph shows 1 initial export commit (plus any subsequent post-export polish commits) rather than historical commits; judges reviewing commit timeline must read the bundled `AI-WORKFLOW-LOG.md` + redacted commit ledger to see chronological Dec 2026 development. | **RECOMMENDED (SAFEST)** |
| **Option 2B (Alternative): Separate Disposable Filtered Clone** | Clone `C:\AETHERBOUND` into a separate folder, use `git filter-repo` inside that disposable clone ONLY to strip heavy `.mp4`/`.webm`/legacy `v1`–`v8` paths and rewrite author emails to GitHub noreply, leaving `C:\AETHERBOUND` untouched. | Preserves multi-commit chronological timestamps (`2026-12-17` to `2026-12-19`) on GitHub's commit graph while removing personal email and `>100 MiB` blobs. | Higher operational complexity; requires installing/running `git-filter-repo` and auditing every rewritten commit SHA (note: docs citing original SHAs like `cb570bb` will differ from rewritten SHAs). | Viable only if owner explicitly wants multi-commit GitHub graph |
| **Option 3: GitHub Noreply for Future Commits Only** | Run `git config --local user.email "<id>+<username>@users.noreply.github.com"` in local repo before any new commits. | Protects all future commits cleanly and takes 1 command. | **Insufficient alone:** does not remove personal Gmail from the `15` existing commits and does not fix the `102.96 MiB` / `2.58 GiB` GitHub push rejection. | **Mandatory companion step**, not standalone solution |

### Recommendation
Adopt **Option 2 (Clean Public Export)** combined with **Option 3 (GitHub noreply email configured before the initial public export commit and all future commits)**. Keep `C:\AETHERBOUND` intact locally as the complete, unrewritten historical archive.

---

## 3. Public Repository Plan (Blueprint Only — Zero GitHub Access)

### Account & Target Repository Naming
- **Local Git verification:** `C:\AETHERBOUND/.git/config` has **`0` remotes**. Neither `roxy4798/cloud9-event-mini-game` nor `rakairsan47/AETHERBOUND` is attached locally.
- **Owner decision required:** Confirm which GitHub account will host the public submission repository (`roxy4798` vs. `rakairsan47`) and whether existing private repo `roxy4798/cloud9-event-mini-game` remains private (recommended: keep private workspace private and create a clean public submission repository).
- **Recommended public repository name:** **`roxy4798/aetherbound`** (fallback alternative: `roxy4798/aetherbound-infernal-ascension`; keep `roxy4798/cloud9-event-mini-game` private). Full GitHub About copy, topics, social preview spec, Release `v1.0.0-submission` notes, inert Pages YAML, and exact `[APPROVAL REQUIRED]` push commands are prepared in [PUBLIC-REPO-LAUNCH.md](PUBLIC-REPO-LAUNCH.md).
- **Branch strategy:**
  - Default branch: `main` (clean public submission source + `AETHERBOUND.html`).
  - Optional future changes after export: short-lived feature branch → PR/merge into `main` using GitHub noreply email.

### Exact Public Export Scope (`222` files including manifest/checksums, `64.87 MiB`, largest file `10.69 MiB`)

| Category | Included in Public Export | Excluded (Preserved Locally in `C:\AETHERBOUND`) |
|---|---|---|
| **Playable build & core build system** | `AETHERBOUND.html` (`10.69 MiB`), `build.cjs`, `package.json`, `package-lock.json`, `.gitignore` | `node_modules/` (re-installable via `npm ci --ignore-scripts`), `tools/` (local portable Blender & FFmpeg) |
| **Editable source & assets** | `src/` (`0.41 MiB`, 23 JS modules + `page.html`), `art/` (`0.60 MiB`), `audio/` (`6.27 MiB`, `render.py` + `bank.json`), `blender/` (`17.45 MiB`, `.blend` masters + `.py` scripts), `models/` (`10.66 MiB`, 4 runtime `.glb`s), `fonts/` (`0.33 MiB`, 12 `.woff2` + `LICENSES.txt`) | `blender/_tex/` (regenerated working PNGs), `*.blend1` autosaves |
| **Licensing & JetBrains evidence** | `LICENSE` (Apache-2.0), `NOTICE`, `.junie/guidelines.md` (`735` bytes), `AGENTS.md` | None — keep 100% intact |
| **Documentation** | `README.md`, `SUBMISSION-DRAFT.md`, `AI_SHOWCASE.md`, `COMPETITION-PACKAGE.md`, `COMPETITION-SCORING.md`, `AI-WORKFLOW-LOG.md`, `AI-SKILLS-REGISTRY.md`, `ASSETS.md`, `QA.md`, `PUBLISH-PLAN.md` | None (note in export README that heavy legacy media links in historical logs are archived locally due to GitHub file-size limits) |
| **QA harnesses & lean receipts (`18.02 MiB`)** | All `qa/*.cjs` test scripts (including `qa/junie-warmup.cjs`, `qa/junie-lifecycle.cjs`, `qa/junie-start-ready.cjs`, `qa/junie-start-timing.cjs`), `qa/antigravity-max-audit-20261219/**` (JSON receipts), `qa/antigravity-final-timing-{c,e}-20261219/receipt.json`, `qa/antigravity-final-lifecycle-20261219/*`, `qa/antigravity-final-ready-20261219/*`, `qa/antigravity-final-readiness-20261219/*`, `qa/junie-lifecycle-repro-20261219/*`, `qa/junie-start-repro-20261219/*`, `qa/atomic/{sequence.jpg,receipt.json}`, `qa/wings/evoult/{compare-evoult.jpg,menu-live.jpg,vesper-voice-metrics.json}`, `qa/wings/final/trace.jpg` | `1,889` legacy archive/video files (`1,727.51 MiB`): `v1/`–`v8/` old builds, `v6-final/`, `v7/`, `qa/v6-gameplay.mp4` (`102.96 MiB`), `qa/v7-gameplay.mp4` (`82.99 MiB`), `qa/flight.mp4`, `qa/opening-evidence-20261217/**`, `qa/polish/**` old capture videos/stills |

### GitHub Repository Metadata & Release Plan
- **Visibility:** Public (only after owner approval).
- **About description:** `Zero-install, offline single-file WebGL2 3D aerial boss duel (Linn vs. Vesper) built for event booths — Cloud9 x JetBrains Hackathon 2026 (Category 3).`
- **About website URL:** `https://roxy4798.github.io/aetherbound/` *(live & verified via GitHub API, Gate 4 complete)*.
- **Topics:** `webgl2`, `threejs`, `browser-game`, `offline-first`, `single-file-html`, `boss-rush`, `blender`, `jetbrains-junie`, `apache-2-0`, `cloud9-jetbrains-hackathon`.
- **License visibility:** Root `LICENSE` is exact official Apache-2.0 (`202` lines) so GitHub automatically shows the `Apache-2.0 license` sidebar badge.
- **Release & Tag plan:**
  - Tag `v1.0.0-submission` on `main`.
  - Create GitHub Release `AETHERBOUND: Infernal Ascension — Competition Submission Build` attaching:
    1. `AETHERBOUND.html` (`11,215,618` bytes) — 1-click offline download for judges.
    2. `SHA256SUMS.txt` containing `b0ff4b55933699e537fc6e853aa65515f3571c435942116b55c9678a3c684ffd  AETHERBOUND.html`.

---

## 4. Judge Demo Hosting Plan (Free Static Hosting — Not Deployed)

### Hosting Options Comparison (Zero Cost, Zero Login for Judges)

| Host | Cost | Single-File Limit | Judge Access / Login | Verdict |
|---|---|---|---|---|
| **GitHub Pages (from Public Repo)** | Free (`1 GB` site limit, `100 GB/mo` soft bandwidth) | Well above `10.69 MiB` (`AETHERBOUND.html`) | Public HTTPS, zero login, zero paywall, linked directly to competition repo | **PRIMARY RECOMMENDATION** |
| **Cloudflare Pages (Free)** | Free (unlimited static bandwidth) | `25 MiB` per file (`10.69 MiB` fits cleanly) | Public HTTPS, zero login | Strong backup mirror |
| **Netlify (Free)** | Free (`100 GB/mo`) | Fits `10.69 MiB` cleanly | Public HTTPS, zero login | Secondary backup mirror |

### Exact GitHub Pages Deployment Layout (No Duplicate `11 MB` File in Git)
- **Preferred method (zero repo bloat):** Add a minimal `.github/workflows/pages.yml` in the public export repo (only after owner approval) that copies `AETHERBOUND.html` to `_site/index.html` AND `_site/AETHERBOUND.html` and deploys `_site/` via official `actions/deploy-pages`.
  - Root URL `https://<owner>.github.io/<repo>/` launches the game directly on load with zero redirect hop.
  - Direct file URL `https://<owner>.github.io/<repo>/AETHERBOUND.html` also works identically.
- **Alternative (zero Actions):** Enable GitHub Pages from `main` branch `/ (root)` and link `https://<owner>.github.io/<repo>/AETHERBOUND.html` directly (or include a tiny 10-line `index.html` meta-refresh redirect to `./AETHERBOUND.html`).
- **Offline fallback for judges:** Judges can also download `AETHERBOUND.html` directly from the GitHub Release and open it via `file://` in Chrome or Edge with zero internet, zero install, and zero server.
- **Judge access rules check:** Keep repo & Pages public and free without login/rate-wall until after the judging period concludes.
- **Honest performance & cold-start note for judges:**
  - Single-file download is `10.69 MiB` (contains Three.js, 4 Blender GLBs, 12 fonts, and 60 audio clips; zero follow-up runtime requests).
  - Measured on Windows / AMD Ryzen 7 7445HS / RTX 4050 Laptop (ANGLE D3D11): cold empty-profile first Start takes `4.19–5.37 s` click-to-HUD (`4.79–6.12 s` to two rAFs) to pre-compile combat shaders and shadow PSOs; warm Start takes **`2.2–2.8 ms`** click-to-HUD (`10.7–13.1 ms` 2-rAF); gameplay runs at `p50 6.1 ms / p99 6.2 ms` (`~160 FPS` on RTX 4050). Weaker non-RTX/iGPU laptops remain **UNVERIFIED** until human hardware testing.

---

## 5. Under-3-Minute Public YouTube Video Plan (Planned Only — Not Recorded, Not Uploaded)

- **Hard rules:** Under `3:00` (`target 2:40` / `160 s`), **Public** (or per exact Devpost visibility rule — Devpost requires public YouTube/Vimeo), **100% real gameplay** captured directly from the verified final `AETHERBOUND.html` SHA-256 (`b0ff4b55...`), live audible game audio (zero fake stock audio), recorded **ONLY after** owner lifts the no-recording hold and completes human playtesting + human audio listening.
- **Capture spec (when authorized):** `1920×1080` at `60 fps` (or `1280×720` `60 fps` if needed for zero recorder hitch), clean desktop audio + separate balanced voiceover track (ducking game audio `-8 dB` only during narration while letting Vesper's demon voice and Atomic Finale hit full impact!).

### Shot List & Timecoded Storyboard (`2:40` Total)

| # | Timecode | Duration | On-Screen Real Gameplay / Evidence | Required Proof Beat |
|---|---|---|---|---|
| 1 | `0:00–0:10` | `10 s` | Open `AETHERBOUND.html` directly → live 3D Meridian Sanctum menu with Linn and Vesper animated in-scene, zero login/loading screen. | Instant single-file offline entry |
| 2 | `0:10–0:20` | `10 s` | Click `SKY ROUTE` (`Dawn` → `Tempest` → `Solstice` live sky/fog/light shift), cycle `LOADOUT` (`Vanguard` / `Tempest` / `Eclipse`), switch `CONTROLS` (`Standard` ↔ `Booth 3-Btn`), click `Take Flight`. | All 3 menu options functional |
| 3 | `0:20–0:36` | `16 s` | Live aerial flight around Vesper; execute full 4-stage **Starfire** chain (`Rend` → `Crossfire` → `Rupture` → `Heavenbreaker`) and release 100% Aether **Charged Nova**. | Basic attack 4-stage evolution + Charged Nova |
| 4 | `0:36–0:48` | `12 s` | Dodge Vesper's incoming strike with **Right-Click Phantom Dash** (Seraphic Phase-Slip cone, warp rift, shockwave distortion, Tailwind trigger). | Right-click move & evasion |
| 5 | `0:48–1:00` | `12 s` | Press **Space Celestial Shield** — Linn's original 5-mesh wings fold forward into golden shield, parry boss projectile, counter with **Divine Counter** (`Shift` / `E`). | Original-wing defense (no duplicates) & parry |
| 6 | `1:00–1:16` | `16 s` | Showcase elemental combos: `Glacial Lance (Q)` → `Thunderfall (E)` = **Shatterstorm**, `Void Rift (G)` + strike = **Cosmic Collapse**, `Dash → Astral Blade (Shift)` = **Phantom Execution**. | Deep combo mechanics & Booth Smart Spell |
| 7 | `1:16–1:32` | `16 s` | Vesper hits Phase 2/3 **ABYSSAL ARCHFIEND** evolution (obsidian crown/mantle/talons); **drop VO to hear Vesper's Klatt vocal-tract demon roar cleanly**; show **Vesper Ultimate (`Apocalypse` / `Cataclysm`)** telegraph and player evade. | Vesper evolution, Klatt demon voice, fair boss ultimate |
| 8 | `1:32–1:50` | `18 s` | Ascension gauge hits 100% → press `R` / `Space` for Linn's **SERAPHIM SOVEREIGN** evolution (original wings expand with crown/pauldrons/spear, strictly celestial/non-demonic) → fire **Divine Ascension → Solar Judgement** beam across eclipse domain. | Linn evolution & interactive ultimate |
| 9 | `1:50–2:08` | `18 s` | Deliver killing blow → **drop VO completely** for the full 5.55-second **Volumetric Atomic Finale** (hitstop destabilization, controlled core flash, shockwave dome, rising 3D FBM mushroom column, dawn aftermath, sub-bass explosion audio). | Signature Atomic Finale climax |
| 10 | `2:08–2:18` | `10 s` | **Victory Grade & Score Screen** (combos, parries, accuracy, route leaderboard) → click **Fly Again** (`Restart`) showing immediate return to `HP 100`, `score 0`, `02:30` clean arena. | Booth score screen & clean next-visitor reset |
| 11 | `2:18–2:32` | `14 s` | Quick real IDE/repo montage: `.junie/guidelines.md`, `qa/junie-warmup.cjs` (`11/11` pass), `qa/junie-lifecycle.cjs`, `build.cjs` single-file pack (`11.21 MB`), Blender 4.2.9 LTS model assets, and honest separate attribution slide (`Owner`, `Junie`, `Codex`, `Antigravity`). | JetBrains Junie & AI workflow proof |
| 12 | `2:32–2:40` | `8 s` | End card: **AETHERBOUND: Infernal Ascension** · `Apache-2.0` Open Source · Offline Single-File HTML · GitHub & Live Demo URLs. | Clean judge call-to-action |

### Voiceover & Subtitle Script Draft (~330 Words — ~2:15 Spoken + 25s Pure Game Audio Moments)

- **`0:00–0:10`:** *"This is AETHERBOUND: Infernal Ascension — a zero-install, single-file offline 3D aerial boss duel built for high-throughput event booths. Open one HTML file in Chrome or Edge, and you are straight into the live 3D arena."*
- **`0:10–0:20`:** *"Before taking flight, visitors can switch Sky Routes with live atmospheric lighting, pick a combat Loadout, or toggle between Full 7-Key Standard and one-minute-pickup Booth 3-Button controls."*
- **`0:20–0:36`:** *"You fly as Linn against Vesper, an adaptive three-phase demon boss. Hold left-click to chain four escalating Starfire forms — from crescent blades to Heavenbreaker — and release at full Aether for a Charged Nova."*
- **`0:36–0:48`:** *"Right-click triggers Phantom Dash, warping through incoming attacks with a supersonic phase-slip cone and radial shockwave distortion."*
- **`0:48–1:00`:** *"Press Space to fold Linn's own original wings forward into Celestial Shield — time the parry and strike back with a Divine Counter."*
- **`1:00–1:16`:** *"Elemental spells chain into real tactical combos: Glacial Lance into Thunderfall triggers Shatterstorm, Void Rift fuels Cosmic Collapse, and Booth mode's Smart Spell lets first-time visitors chain combos with a single button."*
- **`1:16–1:32`:** *"Push Vesper to his final phase and he evolves into the Abyssal Archfiend — listen to his procedurally synthesized Klatt vocal-tract roar as he opens an abyssal rift."* *(4-second VO pause for live Vesper roar & Apocalypse telegraph!)*
- **`1:32–1:50`:** *"At full Resonance, Linn ascends into Seraphim Sovereign — expanding her original wings to channel Divine Ascension and unleash Solar Judgement across the eclipse sky."*
- **`1:50–2:08`:** *(VO silent for full 14 seconds during killing blow + Atomic Finale ignition, shockwave, mushroom column, and aftermath audio; soft line at `2:05`)* *"Every victory closes with a volumetric Atomic Finale."*
- **`2:08–2:18`:** *"The encounter grades your run, records per-route booth scores locally, and one click on Fly Again resets HP, score, shaders, and arena state cleanly for the next visitor in line."*
- **`2:18–2:32`:** *"The entire 11.2-megabyte game packs Three.js, four Blender 4.2 GLBs, sixty procedural DSP audio clips, and embedded open fonts into one offline HTML file. JetBrains Junie drove lifecycle cleanup, warmup engineering, and deterministic test suites alongside Codex, Antigravity, and human creative direction."*
- **`2:32–2:40`:** *"AETHERBOUND: Infernal Ascension — Apache 2.0 open source, zero install, ready for the booth."*

---

## 6. Devpost Submission Draft (English, Local Only — Not Submitted)

- **Hackathon:** Cloud9 × JetBrains: Sky's The Limit Hackathon 2026
- **Submission Category:** **Category 3: Event Mini Game** *(Optional Bonus Track: Best AI-Powered Workflow Story — only if owner publishes a direct case-study/video URL)*
- **Official Deadline:** **13 January 2027, 02:00 WIB** (`12 January 2027, 11:00 PT`)
- **Internal Ready Target:** **11 January 2027** *(48-hour buffer for final live-link check, human playtest, and video verification)*

### Project Title & Tagline
- **Title:** `AETHERBOUND: Infernal Ascension`
- **Tagline:** `Zero-install single-file 3D aerial boss duel built for high-throughput event booths.`

### Placeholders (Fill ONLY After Separate Owner Approvals)
- **Public GitHub Repository URL:** `https://github.com/roxy4798/aetherbound` *(verified public, `Apache-2.0` detected, Gate 3 repo & push complete)*
- **Public Live Demo URL (GitHub Pages):** `https://roxy4798.github.io/aetherbound/` *(verified live HTTPS `200`, byte-identical SHA-256 `b0ff4b55...`, `0` console/page/404 errors in incognito Chrome & Edge, Gate 4 complete)*
- **Offline Single-File Release Download URL:** `https://github.com/roxy4798/aetherbound/releases/tag/v1.0.0-submission` (direct asset: `https://github.com/roxy4798/aetherbound/releases/download/v1.0.0-submission/AETHERBOUND.html`, Gate 3B complete)
- **Public Gameplay Video URL (`<3 min`, YouTube):** `[PENDING_YOUTUBE_URL_UNDER_3MIN]`
- **Optional AI Workflow Story URL (Bonus Track):** `[PENDING_WORKFLOW_STORY_URL]`

### Devpost Description Body Draft

#### Inspiration
Convention booth mini-games face a sharp constraint: visitors walk up cold, expect immediate spectacle and satisfying controls, and must finish cleanly in under three minutes so the queue keeps moving—often on unreliable event Wi-Fi. We set out to build a true 3D aerial action boss fight with real combo depth, dramatic evolutions, and an unforgettable climax, delivered as a single self-contained offline HTML file that launches in Chrome or Edge with zero installation and zero login.

#### What It Does
**AETHERBOUND: Infernal Ascension** pits **Linn**, a celestial Seraph Bearer, against **Vesper**, an adaptive three-phase demon boss, inside the floating Meridian Sanctum:
- **Direct-to-Arena Live 3D Entry:** Opens directly to the live 3D menu with Linn and Vesper animated in-scene, zero login wall, and zero server setup.
- **Three Functional Pre-Duel Selectors:** Cycle **Sky Route** (`Dawn`, `Tempest`, `Solstice`—live sky/fog/lighting changes), **Loadout** (`Vanguard`, `Tempest`, `Eclipse`—measurable combat modifiers), and **Controls** (`Booth 3-Btn` with Smart Contextual Spell for instant pickup, or `Standard` 7-key full manual control).
- **Deep Multi-Ability Magic Combat & Combos:** 4-stage Starfire attack chain (`Rend` → `Crossfire` → `Rupture` → `Heavenbreaker`), Charged Nova / Solar Supernova, Right-Click Phantom Dash (Mach phase-slip + shockwave distortion), Space Celestial Shield (Linn's single original 5-mesh skinned wing rig folds forward to parry), plus real elemental combinations (**Shatterstorm**, **Cosmic Collapse**, **Phantom Execution**, **Divine Counter**, **Celestial Convergence**, and **Power Collision**).
- **Dual Super-Power Evolutions & Interactive Ultimate:** Linn ascends into **SERAPHIM SOVEREIGN** (strictly celestial and non-demonic) to fire **Divine Ascension → Solar Judgement**; Vesper escalates into **ABYSSAL ARCHFIEND** with telegraphed demonic rituals and procedurally synthesized Klatt vocal-tract demon voices.
- **Volumetric Atomic Finale & Instant Booth Reset:** The killing blow triggers a staged volumetric detonation sequence (destabilization, controlled HDR core flash, Fresnel shockwave dome, 3D FBM mushroom column, dawn aftermath—skippable after initial impact), followed by Victory grading, per-route local records, and an instant reset to `HP 100 / score 0` with zero leaked visuals, audio, or GPU resources.
- **Accessibility & Adaptive Quality:** Built-in `Reduced Motion`, `Reduced Flashes`, `Gentle Effects`, `VFX Density`, `HUD Scale (80%–130%)`, keyboard menu navigation (`aria-live`), and automatic pixel-ratio scaling that preserves manual overrides.

#### Controls Summary
- **Booth 3-Btn Mode:** Mouse aim/flight · Hold/Release `LMB` (4-stage Starfire / Charged Nova) · `RMB` (Phantom Dash) · `E` or `MMB` (Smart Contextual Spell) · `Space` (Celestial Shield parry, or Divine Ascension / Solar Judgement when full) · `Esc` (Pause / Settings / Restart).
- **Standard Mode:** Adds dedicated keys `Q` (Glacial Lance), `E` (Thunderfall), `G` (Void Rift), `Shift` (Astral Blade), `Space`/`V` (Celestial Shield), `R` (Divine Ascension / Solar Judgement), `F`/`Tab` (Lock-On), and `WASD`/Arrows.

#### How We Built It (Technical Implementation)
- **Deterministic Single-File Offline Bundle (`build.cjs` → `AETHERBOUND.html`, `11,215,618` bytes):** Packs Three.js `0.187.0` (MIT), 23 modular ES files, inline SVG data-URI favicon, 4 length-prefixed binary GLB asset packs, 60 mono 24 kHz procedural audio clips, 12 embedded SIL OFL 1.1 WOFF2 font subsets, and Apache-2.0/MIT/OFL notices into three gzip payloads unpacked natively via `DecompressionStream('gzip')` with zero runtime network requests.
- **Autonomous Local 3D & DSP Pipeline:** 4 editable Blender 4.2.9 LTS masters (`models/linn.glb` 23 bones, `models/vesper.glb` 24 bones, `models/sanctum.glb`, `models/vfx_pack.glb` 32 sculpted VFX/evolution meshes totaling `11,762` triangles) and 60 procedurally generated audio clips via Python NumPy/SciPy (`audio/render.py`), including 10 Vesper demon voices synthesized with a Klatt cascade+parallel vocal-tract filter bank and Rosenberg glottal excitation.
- **Startup, Shader Warmup & Stability Engineering:** Unified single-scene menu+arena rendering, `compileItemKey` variant deduplication, parallel ANGLE `compileAsync` queued launch, hidden-tab `setTimeout` fallback, one-shot pre-duel shadow/PSO warmup, and full `resetCombatVisuals()` teardown across all exit paths.
- **Verified Local Engineering Receipts (RTX 4050 Laptop, Chrome `159` & Edge `159`, offline `file://`, automated suites):**
  - `126` JS/CJS + `7` Python + `4` GLB + `12` WOFF2 + `60` audio static checks (`0` errors, `0` external URLs outside license comment).
  - `8/8` source simulation suites (`52/52` engine checks, `12/12` boss tells, `5`-tier balance) + `11/11` warmup unit tests + `6/6` browser suites + `28/28` option cycles + `5/5` original-wing continuity + `5/5` Atomic Finale cycles (`max 60.6 ms`, `whiteShare 6.0%`).
  - `100/100` rapid restarts on Chrome and Edge with flat GPU resources (`178` geometries / `49` textures / `86` programs / `0.0 MB` heap drift, `p99 6.2 ms`).
  - Warm Start `2.2–2.8 ms` click-to-HUD (`10.7–13.1 ms` 2-rAF); cold empty-profile Start `4.19–5.37 s` click-to-HUD (`4.79–6.12 s` 2-rAF).
  - Unrecorded automated Booth 3-Btn Victory + Atomic Finale + clean reset on `6639a210`: Chrome `100.93 s` real (`157,010` pts, `49 HP`, `52` combos, `5` parries, `p99 12.1 ms`) and Edge `113.74 s` real (`158,342` pts, `69 HP`, `52` combos, `4` parries, `p99 12.1 ms`). *(Note: automated bot runs verify technical loops and do not replace human playtesting.)*

#### Methodology & JetBrains Junie Contribution (Separate Honest Attribution)
We enforced strict verification-first development and honest, separate contributor records throughout the project:
- **Owner (`Raka Irsan Pratama`):** Creative direction, celestial Linn vs. demon Vesper identity, single original-wing rule, iterative rejection/approval verdicts, Apache-2.0 license choice, and final release authority.
- **JetBrains Junie (AI Agent — `.junie/guidelines.md`, local commits `4fda8ff`, `c28e95f`, `7414cc9c`):** Built early MSAA/combat rules/input-buffer foundations, independently reproduced two subtle offline defects (`Esc → Home` leftover combat pools and early Start entering play with `114` uncompiled shaders / `36` textures), engineered `resetCombatVisuals()`, `requestStart()` launch gating, `compileItemKey` shader-variant deduplication, 11 deterministic warmup unit tests (`qa/junie-warmup.cjs`), offline lifecycle/readiness/timing Playwright harnesses (`qa/junie-lifecycle.cjs`, `qa/junie-start-ready.cjs`, `qa/junie-start-timing.cjs`), and initial English competition package drafts. *(WebStorm IDE usage is not claimed.)*
- **Codex:** Built the V7 single-file engine foundation, Blender character rigs (`19d9d783`), opening/combat polish (`4455db3`), and single 5-mesh `pinion`-weighted Linn wing animation system (`82ca2d21`).
- **Antigravity:** Built the volumetric Atomic Finale (`src/atomic.js`), Blender 4.2.9 LTS 32-mesh VFX/evolution overhaul, single-scene direct-menu cut, 4-stage Starfire / dual evolutions / ultimates rebuild, Klatt/Rosenberg demon voice DSP (`847b04e`), occlusion-timeout root-cause fix & parallel ANGLE/shadow warmup (`0a488e3d`), Apache-2.0/SIL OFL 1.1 compliance, 16-category offline maximum audit + early-options accessibility fixes (`cb570bb`), and this publish preparation package.
- **Muse:** **None.** Zero Muse handoff or contribution occurred.

#### Curated Screenshots List (Verified Local Stills — Ready for Devpost Gallery Once Approved)
1. [menu.png](qa/antigravity-final-lifecycle-20261219/menu.png) — Direct-to-Arena live 3D menu (`Linn`, `Vesper`, 3 functional selectors, `Take Flight`).
2. [compare-evoult.jpg](qa/wings/evoult/compare-evoult.jpg) — 4-stage Starfire, `SERAPHIM SOVEREIGN`, `ABYSSAL ARCHFIEND`, Linn & Vesper Ultimates.
3. [trace.jpg](qa/wings/final/trace.jpg) — Original 5-mesh Linn wing continuity across Defense shield fold & Divine Ascension expansion.
4. [sequence.jpg](qa/atomic/sequence.jpg) — 6-stage volumetric Atomic Finale progression (`Destabilize` → `Ignition` → `Shockwave` → `Mushroom Column` → `Aftermath` → `Victory`).
5. [retry-after-victory.png](qa/antigravity-final-lifecycle-20261219/retry-after-victory.png) — Clean next-visitor reset (`HP 100`, `score 0`, `02:30`, `0` leftovers).
6. [title-after-rift-3.png](qa/antigravity-final-lifecycle-20261219/title-after-rift-3.png) — Clean return to live 3D title after repeated combat cycles.

#### Competition Eligibility & Rules Checklist
| Rule / Requirement | Current Local Status | Remaining Action Before Submit |
|---|---|---|
| Category 3: Event Mini Game fit (`start → play → score → clean reset`, ideal `<3 min`) | Verified locally (`98.7–119.7 s` automated Booth 3-Btn Victory + clean reset) | Verify real human turn time & comprehension |
| Significant update after `2026-11-17` | Verified locally (major Dec 2026 V7 overhaul, 32 Blender meshes, Klatt audio, Atomic Finale, parallel warmup) | Include redacted local chronological log in public export |
| Qualifying JetBrains tool usage | JetBrains Junie commits (`4fda8ff`, `c28e95f`, `7414cc9c`), `.junie/guidelines.md`, and `qa/junie-*.cjs` verified locally (WebStorm not claimed) | Re-confirm Junie qualifies cleanly under live Devpost Official Rules |
| Open-source license detected in public repo | Verified live on `roxy4798/aetherbound`: GitHub auto-detects `Apache-2.0` from root `LICENSE` + `NOTICE` + verbatim `SIL OFL 1.1` font notices | Complete |
| Public repository with source, assets & run instructions | Verified live at `https://github.com/roxy4798/aetherbound` (`main`, `0` secrets, noreply author) + Release `v1.0.0-submission` | Complete |
| Judge-accessible working build (no login/paywall) | Verified live at `https://roxy4798.github.io/aetherbound/` (`HTTP 200`, byte-identical `AETHERBOUND.html`, `0` console/page/404 errors in incognito Chrome & Edge) + offline Release download | Complete |
| Public `<3 min` gameplay video on YouTube | `2:40` storyboard & VO script ready | Owner lifts no-recording hold, records real gameplay & uploads |
| Deadline compliance (`13 Jan 2027 02:00 WIB`, internal target `11 Jan 2027`) | On schedule (local candidate verified `2026-12-19`) | Complete all 6 owner gates on or before `11 Jan 2027` |

---

## 7. Final Pre-Publish Checklist & Separate Owner Approval Gates

Each external milestone below is **strictly gated** and requires separate explicit owner approval before execution:

### Approval Gate 1 — Historical Commit Email & Export Strategy (RESOLVED LOCALLY)
- [x] Owner confirmed Option 2 Clean Public Export (`C:\AETHERBOUND-public-export`, `222` files, `64.88 MiB`, zero rewrite of `C:\AETHERBOUND`).
- [x] Owner provided verified GitHub noreply identity (`roxy4798`, ID `178382217`): `Raka Irsan Pratama <178382217+roxy4798@users.noreply.github.com>` configured locally in `C:\AETHERBOUND-public-export` ONLY and committed on `main` (`4848347c51737082bc7698223803a2cd3ab1ac13`, `0` remotes, clean tree; global Git config and `C:\AETHERBOUND` config untouched).
- [x] Redacted chronological commit ledger ([LOCAL-COMMIT-LEDGER.md](LOCAL-COMMIT-LEDGER.md) — `31` commits from `2026-12-16` to `2026-12-19`, zero emails/secrets/session IDs) included in clean public export to strengthen post-2026-11-17 eligibility and Best AI-Powered Workflow Story evidence.

### Approval Gate 2 — Human Playtest, Audio Listening & Hardware Verdict (Currently UNVERIFIED)
- [ ] Owner + at least 1 uncoached first-time player play `AETHERBOUND.html` (`b0ff4b55`) in Chrome/Edge (`Booth 3-Btn` and `Standard`) and verify fun, fairness, control clarity, and real `<3 min` completion/retry.
- [ ] Human listens directly on both booth speakers and headphones across title, stacked combat, Vesper Klatt demon voices, ultimates, and Atomic Finale.
- [ ] Physical monitor visual check for motion clarity / ghosting.
- [ ] Test `AETHERBOUND.html` on at least one weaker non-RTX / integrated-GPU booth laptop (if available) and record honest cold-start/FPS observations.
- [ ] Re-verify live Cloud9 × JetBrains Devpost Official Rules and JetBrains-tool eligibility before publishing.

### Approval Gate 3 — Public Repository Creation, Push & Release `v1.0.0-submission` (COMPLETE)
- [x] Owner approved target public repository `roxy4798/aetherbound` (keeping `roxy4798/cloud9-event-mini-game` private).
- [x] Created empty public repository `https://github.com/roxy4798/aetherbound`, added `origin` in `C:\AETHERBOUND-public-export` only (`C:\AETHERBOUND` remains `0` remotes), pushed `main` (`9d2c7cc4766cb90c255f02eae8680584e5cd87b0`), and configured exact About description and `10` topics.
- [x] Verified live via GitHub API: `visibility: public`, `default_branch: main`, automatic `Apache-2.0` license detection, `.junie/guidelines.md` & `LOCAL-COMMIT-LEDGER.md` present, README renders all 3 hero stills, author & committer verified as `Raka Irsan Pratama <178382217+roxy4798@users.noreply.github.com>` (`authorLogin: roxy4798`, zero personal email).
- [x] **Gate 3B executed:** Created annotated tag `v1.0.0-submission` on final docs-included `main` commit and published public GitHub Release https://github.com/roxy4798/aetherbound/releases/tag/v1.0.0-submission attaching `AETHERBOUND.html` (`11,215,618` bytes, SHA-256 `b0ff4b55933699e537fc6e853aa65515f3571c435942116b55c9678a3c684ffd`) + `SHA256SUMS.txt`.

### Approval Gate 4 — Judge Live Demo Deployment & Favicon Fix (COMPLETED 2026-12-19)
- [x] Owner explicitly approved enabling GitHub Pages (`build_type: workflow`, zero duplicate `11 MB` blob in Git) on `roxy4798/aetherbound` and embedding an inline base64 SVG data-URI favicon in `src/page.html`.
- [x] Added `.github/workflows/pages.yml` (`push` on `main` + `workflow_dispatch`; `contents: read`, `pages: write`, `id-token: write`; `checkout@v4`, `configure-pages@v5`, `upload-pages-artifact@v3`, `deploy-pages@v4`; artifact `_site/index.html` copied strictly from `AETHERBOUND.html`), pushed favicon rebuild `d05a302426b6d2bb5d637af0e4f5dcec2f3cc314`, and deployed via Actions run `https://github.com/roxy4798/aetherbound/actions/runs/50461261219` (`conclusion: success`; earlier Gate 4 runs `50459346998` and `50460115815` also succeeded).
- [x] Verified live HTTPS `https://roxy4798.github.io/aetherbound/` returns HTTP `200`, `text/html; charset=utf-8`, Fastly gzip wire transfer `8,375,313` bytes (`7.99 MiB`), and decompressed body `11,215,618` bytes / SHA-256 `b0ff4b55933699e537fc6e853aa65515f3571c435942116b55c9678a3c684ffd` (exact byte-for-byte match, zero Pages modification).
- [x] Verified in fresh incognito/no-login **Google Chrome `159`** and **Microsoft Edge `159`** (zero recording, zero script injection, CDP network monitoring): menu renders, selectors cycle (`Dawn → Tempest`, `Standard → Booth 3-Btn`), `Take Flight` enters duel (`warmed: true`, `progs: 86`, `HP 100 / score 0`), `Esc → Restart` & `Esc → Home` reset cleanly, **`0` external host requests, `0` `/favicon.ico` probes, `0` HTTP `404`s, `0` console errors, `0` JS `pageerror`s** (inline SVG favicon decoded cleanly). Honest live HTTPS timings (RTX 4050, incognito fetching `8.38 MB` gzip): Chrome cold `dcl 5,201 ms`, menu `5,299 ms`, warmed Start **`158 ms`**, warm menu-return Start **`41 ms`**; Edge cold `dcl 6,260 ms`, menu `6,395 ms`, warmed Start **`123 ms`**, warm menu-return Start **`38 ms`**.
- [x] Set GitHub About website to `https://roxy4798.github.io/aetherbound/` and updated public `README.md`, `SUBMISSION-DRAFT.md`, `PUBLISH-PLAN.md`, `PUBLIC-REPO-LAUNCH.md`, `COMPETITION-PACKAGE.md`, `QA.md`, and `AI-WORKFLOW-LOG.md`.

### Approval Gate 5 — Under-3-Minute Public Video Recording & YouTube Upload
- [ ] **Owner explicitly lifts the no-recording hold.**
- [ ] Record real live gameplay (`<= 2:40`) from the exact verified `AETHERBOUND.html` build following Section 5 storyboard, with audible Vesper demon roar and Atomic Finale.
- [ ] Human watches full rendered video end-to-end (check sync, audio loudness, legibility, `<3:00` runtime, honest attribution).
- [ ] **Owner explicitly approves public YouTube upload** and confirms URL is playable in incognito without login.

### Approval Gate 6 — Final Devpost Submission (Target `11 Jan 2027`; Hard Deadline `13 Jan 2027 02:00 WIB`)
- [ ] Replace all `[PENDING_*]` URLs in the Devpost draft and upload the 6 curated screenshots.
- [ ] Verify every submitted URL (GitHub repo, Live Demo, Release download, YouTube `<3 min` video, optional AI Workflow Story) opens cleanly in an incognito browser.
- [ ] Confirm **zero Muse handoff** (unless owner separately authorizes Muse later).
- [ ] **Owner explicitly clicks Submit / authorizes final Devpost submission.**

---

## 8. Verified Local Clean Public Export Receipt (`C:\AETHERBOUND-public-export`)

Prepared and re-synced locally on 2026-12-19 following Option 2 above (local only; zero push, zero GitHub access, zero Pages workflow created, zero rewrite of `C:\AETHERBOUND`):

- **Export path:** `C:\AETHERBOUND-public-export`
- **Canonical HTML synced to export:** `AETHERBOUND.html` — **`11,215,618` bytes**, deterministic SHA-256 **`b0ff4b55933699e537fc6e853aa65515f3571c435942116b55c9678a3c684ffd`** (`+1,308` bytes vs. `6639a210` solely for inline SVG data-URI favicon in `src/page.html`; zero visual/audio/gameplay change).
- **Inventory & manifest:** `220` clean public source/asset/doc/QA files + `SHA256SUMS.txt` + `EXPORT-MANIFEST.json` = **`222` files total** (`~64.87 MiB`, **`0` files over `50 MiB`**, largest file `AETHERBOUND.html` at `10.69 MiB`). Full per-file SHA-256 checksums recorded in `C:\AETHERBOUND-public-export\EXPORT-MANIFEST.json` and `C:\AETHERBOUND-public-export\SHA256SUMS.txt`.
- **Exported `README.md` link hygiene:** Replaced `2` local-only `v6-final`/`v7` archive links in `C:\AETHERBOUND-public-export\README.md` with plain-text archive provenance notes so all `4` primary judge-facing docs (`README.md`, `SUBMISSION-DRAFT.md`, `PUBLISH-PLAN.md`, `COMPETITION-PACKAGE.md`) have **`0` broken links** inside the standalone export.
- **Standalone verification inside `C:\AETHERBOUND-public-export`:**
  - Offline rebuild (`node build.cjs` via temporary `node_modules` junction, removed afterward): **`11,214,310` bytes, SHA-256 `6639a210a7b14387674f17774a279e8aa59fc4966ddafc37f09a9f7e16e921bf` (`byteIdentical: true`)**.
  - Core suites from export: `qa/junie-warmup.cjs` (`11/11`), unit tests (`52/52`), `rules`, `boss-tells` (`12/12`), `opening-timeline`, `meshes`, `collision-natural-path`, `capture-data-test`, and `balance` (`5` tiers) — **all passed (`0` exit)**.
  - Offline `file://` smoke test on exported `AETHERBOUND.html` (Chrome `159` & Edge `159`, zero recording): live 3D menu, `Dawn → Tempest` route switch, `Booth 3-Btn` switch, `Take Flight` (`warmed: true`, `progs: 86`, `HP 100 / score 0`), `Esc → Restart` (`HP 100 / score 0`), `Esc → Home` (`particles: 0`, `evo: 0`, `atomic: false`), `0` errors, `0` external requests.
- **Privacy & license audit on export:** `0` secret tokens, `0` credential assignments, `0` emails, `0` OS usernames/hostnames, `0` private IPs, `0` UUIDs; `Apache-2.0` root `LICENSE` (`202` lines), `NOTICE`, `package.json`, full `SIL OFL 1.1` text in `fonts/LICENSES.txt`, and `.junie/guidelines.md` verified.
- **Git status in `C:\AETHERBOUND-public-export`:** Initialized and committed locally on branch **`main`** at commit **`4848347c51737082bc7698223803a2cd3ab1ac13`** (`Initial public export of AETHERBOUND: Infernal Ascension`), clean tree (`0` dirty files), **`0` remotes**, author & committer **`Raka Irsan Pratama <178382217+roxy4798@users.noreply.github.com>`** (configured strictly in export repo `.git/config`; global Git config and `C:\AETHERBOUND` local config untouched). Separate Owner, JetBrains Junie, Codex, Antigravity, and Muse (`None`) attribution docs preserved intact inside the commit.
- **Public repo launch package:** [PUBLIC-REPO-LAUNCH.md](PUBLIC-REPO-LAUNCH.md) (repo name comparison recommending `roxy4798/aetherbound`, About/topics/social preview spec, Release `v1.0.0-submission` draft, inert GitHub Pages plan with zero `.github/workflows/` created, and `[APPROVAL REQUIRED]` command checklist), [LOCAL-COMMIT-LEDGER.md](LOCAL-COMMIT-LEDGER.md), and judge-first hero [README.md](README.md) with verified inline stills prepared inside `C:\AETHERBOUND-public-export` (`224` files total including manifest/checksums, `0` files > `50 MiB`).
- **GitHub Pages & Release `v1.0.0-submission` (Gates 3B & 4 complete):** `.github/workflows/pages.yml` deployed on `roxy4798/aetherbound` (`main`, `build_type: workflow`, `https://roxy4798.github.io/aetherbound/`, `0` console/page/404 errors), clean export inventory `225` files (`64.89 MiB`, `0` files > `50 MiB`), canonical `AETHERBOUND.html` `11,215,618` bytes (SHA-256 `b0ff4b55933699e537fc6e853aa65515f3571c435942116b55c9678a3c684ffd`), tagged & released as `v1.0.0-submission`.

