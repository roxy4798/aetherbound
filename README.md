# AETHERBOUND: Infernal Ascension

**Zero-install, offline single-file 3D WebGL2 aerial boss duel built for high-throughput event booths.**

`License: Apache-2.0` · `Format: Single-File Offline HTML (11.21 MB)` · `Engine: Three.js 0.187.0 (MIT)` · `Fonts: SIL OFL 1.1` · `Target: Cloud9 × JetBrains Hackathon 2026 — Category 3: Event Mini Game`

> **Status:** Public repository ([roxy4798/aetherbound](https://github.com/roxy4798/aetherbound), `Apache-2.0`), live GitHub Pages judge demo (`0` console/page errors, `0` external requests), and Release `v1.0.0-submission` published (`AETHERBOUND.html`, `11,215,618` bytes, SHA-256 `b0ff4b55933699e537fc6e853aa65515f3571c435942116b55c9678a3c684ffd`).
> **Live Judge Demo (No Login):** https://roxy4798.github.io/aetherbound/ · **Offline Release (`v1.0.0-submission`):** https://github.com/roxy4798/aetherbound/releases/tag/v1.0.0-submission · **Demo Video (`<3 min`):** `[PENDING_YOUTUBE_URL_UNDER_3MIN]`
> Human playtesting, direct human audio listening, weaker non-RTX booth hardware testing, physical monitor motion checks, `<3 min` demo video, and Devpost submission remain honestly tracked as **PENDING / UNVERIFIED** in [COMPETITION-PACKAGE.md](COMPETITION-PACKAGE.md).

---

## Visual Preview (Real Captured Stills From Local Build)

| Live 3D Direct-to-Arena Menu | Attacks, Dual Evolutions & Ultimates | 6-Stage Volumetric Atomic Finale |
|---|---|---|
| ![Live 3D Menu — Linn vs Vesper](qa/antigravity-final-lifecycle-20261219/menu.png) | ![Basic Attacks, Evolutions & Ultimates](qa/wings/evoult/compare-evoult.jpg) | ![6-Stage Volumetric Atomic Finale](qa/atomic/sequence.jpg) |

Fly as **Linn** (celestial Seraph Bearer, strictly non-demonic, single 5-mesh skinned wing rig that folds into Celestial Shield and expands during Divine Ascension) against **Vesper** (adaptive three-phase demon boss with procedurally synthesized Klatt vocal-tract roars) in a sub-3-minute booth encounter that resets cleanly for the next visitor.

---

## Quick Start (Live Demo or Single-File Offline HTML)

- **Play online in browser (no login, zero console/page errors, zero external runtime requests):** Open https://roxy4798.github.io/aetherbound/ in **Google Chrome** or **Microsoft Edge** (serves the exact byte-identical `11,215,618`-byte `AETHERBOUND.html` compressed to `8.38 MB` gzip over HTTPS, with inline SVG favicon and zero third-party calls).
1. **Or play 100% offline:** Download [AETHERBOUND.html](https://github.com/roxy4798/aetherbound/releases/download/v1.0.0-submission/AETHERBOUND.html) (`11,215,618` bytes) from Release `v1.0.0-submission` (or open [AETHERBOUND.html](AETHERBOUND.html) from a local clone) directly in **Google Chrome** or **Microsoft Edge** via `file://` (double-click or drag into a browser tab).
2. **Zero server, zero install, zero login, zero third-party network calls:** Three.js `0.187.0`, 4 Blender 4.2.9 LTS GLB packs (`32` sculpted VFX/evolution meshes + rigged character/sanctum masters), 12 WOFF2 font subsets, and 60 procedurally synthesized 24 kHz audio clips are bundled inside the single HTML file.
3. Press **F11** for fullscreen booth display.
4. On the live 3D title menu, optionally choose **Sky Route** (`Dawn`, `Tempest`, or `Solstice`), **Loadout** (`Vanguard`, `Tempest`, or `Eclipse`), and **Controls** (`Booth 3-Btn` or `Standard`), then click **Take Flight** (or press **Enter**).

> **Honest Startup & Hardware Note:** Offline `file://` on Windows / RTX 4050 Laptop (ANGLE D3D11, Chromium shader disk cache disabled), cold empty-profile first Start takes `4.19–5.37 s` (`clickToHud`) to pre-compile combat shaders and shadow PSOs; warm Start takes **`2.2–2.8 ms`** (`10.7–13.1 ms` to two post-HUD rAFs). Over live HTTPS (`https://roxy4798.github.io/aetherbound/`, incognito Chrome/Edge), initial page download of the `8.38 MB` gzipped bundle takes `~5.2–6.3 s` depending on network bandwidth, menu renders `~100–135 ms` later, and `Take Flight` starts in **`123–158 ms`** once warmed (`38–41 ms` on menu return; `1.37–2.13 s` if clicked immediately before background warmup finishes). Weaker non-RTX / integrated-GPU laptops remain UNVERIFIED until tested.

---

## Controls & Booth Combat Loop

The encounter is built around a repeatable sub-3-minute booth turn: live 3D menu → three-phase aerial duel with elemental combinations, original-wing parries, super-power evolutions (`SERAPHIM SOVEREIGN` vs. `ABYSSAL ARCHFIEND`), and interactive `Divine Ascension` → `Solar Judgement` → volumetric **Atomic Finale** → Victory/Defeat grade and per-route local leaderboard → instant **Restart** (`HP 100`, `score 0`, clean state).

### Booth 3-Btn Profile (Event Pickup Mode)

| Input | Action |
|---|---|
| **Mouse / Touch drag** | Aim, flight heading, and altitude (auto-closes distance while locked on; touch hold/release on canvas fires Starfire / releases Nova). |
| **Hold / Release `LMB`** | 4-stage Starfire chain (`Rend` → `Crossfire` → `Rupture` → `Heavenbreaker`); release at 100% Aether for **Charged Nova** (`Solar Supernova` with Tailwind). |
| **Right Click (`RMB`)** | **Phantom Dash** (timed evasion builds Aether and grants Tailwind). |
| **Middle Click (`MMB`) or `E`** | **Smart Contextual Spell** (auto-prioritizes Interrupt → Divine Counter after parry → Shatterstorm → Cosmic Collapse → Phantom Execution). |
| **`Space`** | **Celestial Shield** (Linn's original wings fold forward to parry; triggers **Divine Ascension** → **Solar Judgement** when gauge is full). |
| **`Esc`** | Pause, accessibility/quality settings (`Reduced Motion`, `Reduced Flashes`, `Gentle Effects`, `HUD Scale 80–130%`, `VFX Density`), restart, or return to menu. |

### Standard Profile (Full 7-Key Manual Controls)

| Input | Action |
|---|---|
| **Mouse / `WASD` / Arrow keys** | Flight direction, turn, and altitude. |
| **Hold `LMB` or `J`** | 4-stage Starfire chain; release at 100% Aether for **Charged Nova**. |
| **`RMB` or `K`** | **Phantom Dash**; follow with `Shift` for **Phantom Execution**. |
| **`Q`**, **`E`** | **Glacial Lance** (`Q`) and **Thunderfall** (`E`; chain `Q` → `E` for **Shatterstorm**; save `E` to interrupt winged boss attacks). |
| **`G`** | **Void Rift** (follow with Nova or `E` for **Cosmic Collapse**, or `Q` for **Celestial Convergence**). |
| **`Shift`** | **Astral Blade** (lunge to weak point and pierce boss barrier). |
| **`Space` or `V`** | **Celestial Shield** parry (follow with `Shift` or `E` for **Divine Counter**). |
| **`R`** | **Divine Ascension** (`SERAPHIM SOVEREIGN` evolution); press **`R`** again for **Solar Judgement**. |
| **`F` or `Tab`** | Toggle lock-on camera. |
| **`Esc`** | Pause / settings / restart / menu (`Enter` inside pilot name input saves booth record on Victory screen). |

---

## JetBrains Junie & Multi-Agent Workflow Evidence

This repository preserves transparent, separate contributor attribution and verifiable JetBrains Junie artifacts (for both Category 3 eligibility and the optional **Best AI-Powered Workflow Story** bonus track):

- **JetBrains Junie artifacts in this repository:** [.junie/guidelines.md](.junie/guidelines.md), [qa/junie-warmup.cjs](qa/junie-warmup.cjs) (`11/11` deterministic shader warmup unit tests), [qa/junie-lifecycle.cjs](qa/junie-lifecycle.cjs), [qa/junie-start-ready.cjs](qa/junie-start-ready.cjs), [qa/junie-start-timing.cjs](qa/junie-start-timing.cjs), defect reproduction receipts (`qa/junie-lifecycle-repro-20261219/`, `qa/junie-start-repro-20261219/`), and chronological records in [LOCAL-COMMIT-LEDGER.md](LOCAL-COMMIT-LEDGER.md). *(WebStorm IDE usage is explicitly not claimed.)*

| Contributor | Separate Verified Contributions |
|---|---|
| **Owner (`Raka Irsan Pratama`)** | Creative direction, celestial non-demonic Linn vs. demon Vesper identity, original single-wing mandate, visual/audio rejection & freeze verdicts (`2026-12-19`), Apache-2.0 license choice, and final approval authority. |
| **JetBrains Junie** | Early MSAA/combat/input foundations (`4fda8ff`), independent offline defect reproduction (`Esc → Home` pools & `114` uncompiled shaders), `resetCombatVisuals()`, `requestStart()` launch gating, `compileItemKey` variant deduplication, `11` warmup unit tests, lifecycle/readiness/timing harnesses, and initial competition drafts (`c28e95f`, `7414cc9`). |
| **Codex** | V1–V7 single-file engine foundation, Blender character rigs (`19d9d78`), V7 opening/combat polish (`4455db3`), and single 5-mesh `pinion`-weighted Linn wing animation system (`82ca2d2`). |
| **Antigravity** | Volumetric Atomic Finale (`src/atomic.js`), Blender 4.2.9 LTS 32-mesh VFX/evolution overhaul, single-scene direct-menu cut, 4-stage Starfire / dual evolutions / ultimates, Klatt/Rosenberg demon voice DSP (`847b04e`), occlusion-timeout root-cause fix & parallel ANGLE warmup (`0a488e3`), Apache-2.0/SIL OFL 1.1 compliance (`cb570bb`), 8 UX/Booth/accessibility/touch micro-audit fixes (`62ff7d9`), and clean public export packaging. |
| **Muse** | **None.** Zero Muse handoff or contribution occurred. |

---

## Local Build & Offline Verification

Requires **Node.js 24**. On a fresh checkout, install dev dependencies with `npm ci --ignore-scripts` (or `npm.cmd ci --ignore-scripts` on Windows).

- **Rebuild deterministic single-file HTML:** `node build.cjs` (reproduces `AETHERBOUND.html` byte-identically: `11,215,618` bytes, SHA-256 `b0ff4b55933699e537fc6e853aa65515f3571c435942116b55c9678a3c684ffd`).
- **Core deterministic source & warmup suites:** `node qa/polish-tests.cjs source` (`8/8`: `52/52` engine checks, rules, `12/12` boss tells, `5`-tier balance) and `node --test qa/junie-warmup.cjs` (`11/11`).
- **Optional free local asset regeneration:**
  - 3D masters & GLB exports: `./blender/rebuild.ps1` using local portable Blender 4.2.9 LTS (`tools/blender/blender.exe`, excluded from Git).
  - Procedural audio bank: `python audio/render.py` using NumPy and SciPy (`60` mono 24 kHz clips written to `audio/bank.json`).

---

## Documentation & Verification Index

- [SUBMISSION-DRAFT.md](SUBMISSION-DRAFT.md) — English submission description, engineering methodology, and Best AI-Powered Workflow Story case-study draft.
- [AI_SHOWCASE.md](AI_SHOWCASE.md) — Multi-contributor AI showcase with strict separate attribution.
- [LOCAL-COMMIT-LEDGER.md](LOCAL-COMMIT-LEDGER.md) — Email-free chronological ledger of all `31` local development commits (`2026-12-16` to `2026-12-19`).
- [COMPETITION-PACKAGE.md](COMPETITION-PACKAGE.md) — Judge-first package, screenshot pack, and skeptical mock-judge scorecards.
- [PUBLISH-PLAN.md](PUBLISH-PLAN.md) & [PUBLIC-REPO-LAUNCH.md](PUBLIC-REPO-LAUNCH.md) — Clean export audit, Release `v1.0.0-submission` draft, GitHub Pages plan, and approval checklist.
- [AI-WORKFLOW-LOG.md](AI-WORKFLOW-LOG.md) · [AI-SKILLS-REGISTRY.md](AI-SKILLS-REGISTRY.md) · [ASSETS.md](ASSETS.md) · [QA.md](QA.md) · [COMPETITION-SCORING.md](COMPETITION-SCORING.md) — Detailed technical logs, read-only open reference audits, asset provenance, and QA records.
- [EXPORT-MANIFEST.json](EXPORT-MANIFEST.json) & [SHA256SUMS.txt](SHA256SUMS.txt) — Complete file inventory and SHA-256 checksums for this clean public export (`0` files over `50 MiB`).
- Historical checkpoints (`v1`–`v8`, `v6-final`, `v7`) and bulky legacy capture videos referenced in older historical logs are preserved in the local development archive and omitted from this clean public export to stay well under GitHub file-size limits.

---

## License

- **Project source code and original assets** (`src/`, `art/`, `audio/`, `blender/`, `models/`, `qa/`, `build.cjs`, and documentation): licensed under the **Apache License, Version 2.0**, Copyright 2026 Raka Irsan Pratama. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
- **Three.js 0.187.0** (bundled inside `AETHERBOUND.html`): **MIT License** (`Copyright © 2010-2026 three.js authors`; full text embedded in `AETHERBOUND.html`).
- **Embedded Web Fonts** (`Cinzel`, `Cormorant Garamond`, `Manrope`, `Space Grotesk` in `fonts/`): separately licensed under the **SIL Open Font License, Version 1.1** (never sold standalone; not relicensed under Apache-2.0). Copyright notices and the verbatim SIL OFL 1.1 license text are provided in [fonts/LICENSES.txt](fonts/LICENSES.txt) and embedded inside `AETHERBOUND.html`.
- **Dev-only tooling** (not bundled in `AETHERBOUND.html`): Playwright Core 1.66.0 (`Apache-2.0`), optional local Blender 4.2.9 LTS (`GPL-3.0`; authored outputs remain original works), NumPy/SciPy (`BSD-3-Clause`). Zero LYGIA code is used anywhere in this repository.
