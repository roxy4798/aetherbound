# AETHERBOUND: Infernal Ascension

**Single-file offline 3D aerial boss duel** — **Linn** (celestial Seraph Bearer) versus **Vesper** (adaptive three-phase demon boss) — built as a local candidate for the **Cloud9 × JetBrains Hackathon 2026 (Category 3: Event Mini Game)**.

> **Local candidate only:** not deployed, not published, not submitted, and no Muse handoff has been initiated. Human playtesting, human audio listening, weaker booth hardware testing, public demo URL, and public demo video remain pending owner review.

---

## Quick Start (Single-File Offline HTML)

1. Open [AETHERBOUND.html](AETHERBOUND.html) directly in **Google Chrome** or **Microsoft Edge** via `file://` (double-click the file or drag it into a browser tab).
2. No web server, installation, login, or internet connection is required: the WebGL2 engine (`Three.js`), 4 Blender GLB asset packs, 12 WOFF2 font subsets, and 60 procedurally synthesized audio clips are embedded inside the single HTML file.
3. Press **F11** for fullscreen booth display.
4. On the live 3D title menu, optionally choose **Sky Route** (`Dawn`, `Tempest`, or `Solstice`), **Loadout** (`Vanguard`, `Tempest`, or `Eclipse`), and **Controls** (`Booth 3-Btn` or `Standard`), then click **Take Flight** (or press **Enter**).

---

## Controls & Combat Loop

The encounter is designed around a sub-3-minute booth turn: live 3D menu → three-phase aerial duel with elemental combinations, original-wing parries, super-power evolutions (`SERAPHIM SOVEREIGN` vs. `ABYSSAL ARCHFIEND`), and interactive `Divine Ascension` → `Solar Judgement` → volumetric **Atomic Finale** → Victory/Defeat grade and per-route local leaderboard → instant **Restart** (`HP 100`, `score 0`, clean state).

### Booth 3-Btn Profile (Event Default Option)

| Input | Action |
|---|---|
| **Mouse move** | Aim, flight heading, and altitude (auto-closes distance while locked on). |
| **Hold / Release Left Click (`LMB`)** | 4-stage Starfire chain (`Rend` → `Crossfire` → `Rupture` → `Heavenbreaker`); release at 100% Aether for **Charged Nova** (`Solar Supernova` with Tailwind). |
| **Right Click (`RMB`)** | **Phantom Dash** (timed evasion builds Aether and grants Tailwind). |
| **Middle Click (`MMB`) or `E`** | **Smart Contextual Spell** (automatically chains `Glacial Lance`, `Thunderfall` → `Shatterstorm`, `Void Rift` → `Cosmic Collapse`, or `Phantom Execution`). |
| **`Space`** | **Celestial Shield** (Linn's original wings fold forward to parry; triggers **Divine Ascension** → **Solar Judgement** when Ascension gauge is full). |
| **`Esc`** | Pause, accessibility/quality settings, restart, or return to menu (pausing marks the run as unranked practice). |

### Standard Profile (Full Manual Controls)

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
| **`Esc`** | Pause / settings / restart / menu. |

---

## Local Build & Verification

Requires **Node.js 24** (for bundling and tests). On a clean checkout, install dev dependencies with `npm.cmd ci --ignore-scripts`.

- **Rebuild single-file HTML:** `node build.cjs` (deterministic offline pack of `src/*.js`, `src/page.html`, `models/*.glb`, `audio/bank.json`, `fonts/*.woff2`, `art/sanctuary-entry.webp`, `NOTICE`, `Three.js` MIT license, and `fonts/LICENSES.txt`).
- **Source & warmup unit suites:** `node qa/polish-tests.cjs source` and `node --test qa/junie-warmup.cjs`.
- **Optional asset regeneration (local free tools):**
  - 3D masters & GLB exports: `./blender/rebuild.ps1` using local portable Blender 4.2.9 LTS (`tools/blender/blender.exe`, excluded from Git).
  - Audio bank regeneration: `python audio/render.py` using NumPy and SciPy (60 mono 24 kHz clips written to `audio/bank.json`).

---

## Project Documentation & Local Records

- [SUBMISSION-DRAFT.md](SUBMISSION-DRAFT.md) — Local English submission text description and engineering methodology draft (not submitted).
- [PUBLISH-PLAN.md](PUBLISH-PLAN.md) — Local publish preparation plan: Git/email/size audit, clean public export scope, free demo hosting plan, `<3 min` video storyboard/script, Devpost draft, and 6 separate owner approval gates (nothing published).
- [AI_SHOWCASE.md](AI_SHOWCASE.md) — Multi-contributor AI workflow showcase with separate Owner, Junie, Codex, Antigravity, and Muse attribution.
- [COMPETITION-PACKAGE.md](COMPETITION-PACKAGE.md) — Judge-first readiness package and skeptical mock judging risk audit.
- [COMPETITION-SCORING.md](COMPETITION-SCORING.md) — Competition rules checklist and evidence matrix.
- [AI-WORKFLOW-LOG.md](AI-WORKFLOW-LOG.md) · [AI-SKILLS-REGISTRY.md](AI-SKILLS-REGISTRY.md) · [ASSETS.md](ASSETS.md) · [QA.md](QA.md) — Chronological engineering log, audited external references, asset provenance, and QA records.
- [EXPORT-MANIFEST.json](EXPORT-MANIFEST.json) & [SHA256SUMS.txt](SHA256SUMS.txt) — Complete file inventory and SHA-256 checksums for this clean public export (`0` files over `50 MiB`).
- Historical checkpoints (`v1`–`v8`, `v6-final`, `v7`) and bulky legacy capture videos referenced in older Indonesian historical logs are preserved in the local development archive and omitted from this clean public export to stay well under GitHub file-size limits.

---

## License

- **Project source code and original assets** (`src/`, `art/`, `audio/`, `blender/`, `models/`, `qa/`, `build.cjs`, and documentation): licensed under the **Apache License, Version 2.0**, Copyright 2026 Raka Irsan Pratama. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
- **Three.js 0.187.0** (bundled inside `AETHERBOUND.html`): **MIT License** (`Copyright © 2010-2026 three.js authors`; full text embedded in `AETHERBOUND.html`).
- **Embedded Web Fonts** (`Cinzel`, `Cormorant Garamond`, `Manrope`, `Space Grotesk` in `fonts/`): separately licensed under the **SIL Open Font License, Version 1.1** (never sold standalone; not relicensed under Apache-2.0). Copyright notices and the verbatim SIL OFL 1.1 license text are provided in [fonts/LICENSES.txt](fonts/LICENSES.txt) and embedded inside `AETHERBOUND.html`.
- **Dev-only tooling** (not bundled in `AETHERBOUND.html`): Playwright Core 1.66.0 (`Apache-2.0`), optional local Blender 4.2.9 LTS (`GPL-3.0`; authored outputs remain original works), NumPy/SciPy (`BSD-3-Clause`). Zero LYGIA code is used anywhere in this repository.
