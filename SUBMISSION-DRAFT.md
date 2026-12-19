# AETHERBOUND: Infernal Ascension — Local Submission Draft

> **STATUS: SUBMISSION PREPARATION DRAFT (PUBLIC REPO, LIVE PAGES DEMO & RELEASE `v1.0.0-submission` PUBLISHED; VIDEO & DEVPOST NOT YET SUBMITTED).**
> Public repository: https://github.com/roxy4798/aetherbound (`Apache-2.0` detected). Live judge demo (GitHub Pages): https://roxy4798.github.io/aetherbound/ (verified HTTPS `200`, byte-identical to canonical `AETHERBOUND.html`, `0` console/page errors, `0` external requests). Offline Release `v1.0.0-submission`: https://github.com/roxy4798/aetherbound/releases/tag/v1.0.0-submission. `<3 min` demo video, Devpost submission, and Muse handoff have NOT been executed. Every number below comes strictly from verified test runs on the hardware specified; zero numbers are estimated or invented.

---

## 1. Project Text Description Draft (English)

### Elevator Pitch
**AETHERBOUND: Infernal Ascension** is a zero-install, offline single-file WebGL2 3D aerial boss duel built for high-throughput event booths. Open one standalone HTML file in Chrome or Edge and fly immediately as **Linn**, a celestial Seraph Bearer, against **Vesper**, an adaptive three-phase demon boss, in a sub-3-minute skill-based encounter that resets cleanly for the next visitor.

### Inspiration
Event mini-games at convention booths fail in two opposite ways: either they are trivial browser toys with no combat depth, or they require installers, accounts, cloud backends, and slow tutorials that stall queues. We wanted the visual drama, anticipation-and-impact rhythm, and replayable mastery of a stylized 3D action boss fight packed into a portable single-file HTML build that runs reliably offline on a booth laptop with zero network dependency.

### What It Does
- **Direct-to-Arena Live 3D Entry:** Opening `AETHERBOUND.html` renders the Meridian Sanctum arena immediately with Linn and Vesper live in-scene—no login screen, no server setup, and no unskippable loading theater.
- **Three Functional Pre-Duel Options:** Visitors or booth staff can cycle **Sky Route** (`Dawn`, `Tempest`, `Solstice`—changing live atmosphere, sky dome, fog, and lighting), **Loadout** (`Vanguard`, `Tempest`, `Eclipse`—changing real combat multipliers and cooldowns), and **Controls** (`Booth 3-Btn` for immediate event pickup or `Standard` 7-key full manual control).
- **Deep Multi-Ability Aerial Combat:** Players chain a 4-stage Starfire attack sequence (`Rend` → `Crossfire` → `Rupture` → `Heavenbreaker`), charge **Charged Nova / Solar Supernova**, evade with **Phantom Dash**, weave elemental combos (`Glacial Lance` + `Thunderfall` = **Shatterstorm**; `Void Rift` + Nova/Thunder = **Cosmic Collapse**; `Phantom Dash` + `Astral Blade` = **Phantom Execution**; parry + strike = **Divine Counter**), and parry with **Celestial Shield** using Linn's single original 5-mesh skinned wing rig.
- **Dual Super-Power Evolutions & Interactive Ultimate:** Filling Ascension triggers Linn's **SERAPHIM SOVEREIGN** evolution (her original wings expand alongside sculpted regalia and an interactive **Divine Ascension** → **Solar Judgement** beam while keeping Linn strictly celestial and non-demonic). Across three adaptive phases, Vesper escalates into **ABYSSAL ARCHFIEND** with telegraphed demonic rituals, portals, and procedurally synthesized Klatt vocal-tract demon voices.
- **Volumetric Atomic Finale & Instant Next-Player Reset:** Delivering the killing blow triggers a staged volumetric detonation sequence—hitstop destabilization, controlled HDR core flash, Fresnel shockwave dome, 3D FBM mushroom energy column, debris, and dawn aftermath (skippable after initial impact)—followed by Victory grading, per-route local records, and an instant reset to `HP 100 / score 0` with zero leftover visual or audio state.
- **Built-in Accessibility & Adaptive Quality:** Includes `Reduced Motion`, `Reduced Flashes`, `Gentle Effects`, `VFX Density` (`Light` / `Full`), `HUD Scale` (`80%–130%`), keyboard menu navigation, and an automatic pixel-ratio quality controller that preserves manual user overrides.

### Controls Summary
- **Booth 3-Btn:** Mouse aim/flight, hold/release `LMB` (Starfire chain / Charged Nova), `RMB` (Phantom Dash), `E` or `MMB` (Smart Contextual Spell), `Space` (Celestial Shield parry or Divine Ascension / Solar Judgement when charged), `Esc` (Pause / Settings / Restart).
- **Standard:** Adds dedicated keys `Q` (Glacial Lance), `E` (Thunderfall), `G` (Void Rift), `Shift` (Astral Blade), `Space`/`V` (Celestial Shield), `R` (Divine Ascension / Solar Judgement), `F`/`Tab` (Lock-On), and `WASD`/Arrows.

---

## 2. Methodology & Engineering Write-Up Draft (English)

### Single-File Offline Architecture
`build.cjs` deterministically compiles the entire game into `AETHERBOUND.html` (`11.21 MB`) using three gzip-compressed payloads (`pack-core` for Three.js `0.187.0` + 23 ES modules, `pack-models` using length-prefixed binary framing for 4 GLB packs, and `pack-audio` for `audio/bank.json`), 12 inline base64 WOFF2 font subsets (SIL OFL 1.1), a WebP initial backdrop, and embedded Apache-2.0/MIT/SIL-OFL notices. The browser unpacks payloads with native `DecompressionStream('gzip')` and `Blob` URLs, making zero runtime HTTP requests over `file://`.

### Autonomous Local Asset & Audio Pipeline
- **3D Modeling & Rigging (Blender 4.2.9 LTS portable, offline):** `blender/build_linn.py` (23-bone rigged Linn), `blender/build_vesper.py` (24-bone rigged Vesper), `blender/build_sanctum.py` (instanced Gothic-celestial arena architecture), and `blender/build_vfx_meshes.py` (32 sculpted VFX/evolution/ultimate meshes totaling `11,762` triangles in `models/vfx_pack.glb`) produce editable `.blend` masters and optimized runtime `.glb` files locally with zero paid APIs.
- **Procedural Audio & Klatt Demon Voice DSP (`audio/render.py` + `src/sound.js`):** 60 mono 24 kHz audio clips are synthesized offline via NumPy and SciPy, including 10 Vesper demon vocalizations built with a Klatt hybrid cascade+parallel vocal-tract filter bank, Rosenberg glottal excitation, `f0/2` false-vocal-fold sub-harmonics, and dark cathedral impulse-response convolution (`0` clipping verified on rendered stems). Runtime Web Audio mixes stems through dynamic buses with loudness/peak protection.

### Performance & Startup Engineering
To eliminate menu stalls and mid-combat shader compilation hitches on ANGLE D3D11:
1. Unified the title menu and combat arena into a single Three.js `scene` (removing the old dual-scene opening), keeping draw calls lower and warm Start under `100 ms`.
2. Deduplicated shader warmup variants (`compileItemKey`) and added queued launch gating (`requestStart()`) that submits remaining `warmQueue` items in a parallel `renderer.compileAsync()` batch, skips wasted Title rendering during queued launch, runs a hidden-tab `setTimeout` fallback so occluded tabs never deadlock, and executes a one-shot pre-duel shadow/PSO warmup pass before handing control to the player.
3. Extended `resetCombatVisuals()` to tear down all active projectiles, fields, lightning, evolution regalia, atomic finale meshes, horizon overrides, dynamic lights, and HUD evolution flags across `Esc → Home`, `Victory → Retry`, `Defeat → Retry`, and `Atomic Skip → Retry`.

### Verification Methodology & Honesty Boundaries
We strictly separate **automated evidence** from **human evaluation**:
- Automated suites cover deterministic source simulation (`52/52` engine checks, rules, 12/12 boss tells, 5-tier balance strategies, 11/11 warmup unit tests) and offline `file://` Chrome/Edge runtime suites (repeated menu/duel/reset lifecycles, 28 option cycles, 5-mesh wing attachment trace, 5/5 Atomic Finale cycles, 100 rapid restarts resource-leak audits, adaptive quality checks, and full unrecorded Booth 3-Btn runs).
- Automated bot runs read internal game state and **do not** prove human fun, uncoached comprehension, audio aesthetics, or non-RTX booth hardware performance. Those items are explicitly tracked as pending below.
- External engineering references were audited read-only for source, maintainer, license (MIT/Zlib/Apache-2.0), and compatibility before re-implementing principles in original code (`AI-SKILLS-REGISTRY.md`). Zero LYGIA code and zero paid services are used anywhere in the repository.

---

## 3. Separate Contributor Attribution

| Contributor | Verified Role & Contributions |
|---|---|
| **Owner (Raka Irsan Pratama)** | Creative direction, character/boss identity (celestial non-demonic Linn vs. demon Vesper), original-wing continuity rule, visual/audio rejection & approval gates (freezing the 2026-12-19 visual/audio baseline), Apache-2.0 license selection, and final publication/submission authority. |
| **Junie (JetBrains AI Agent)** | Preserved checkpoints `4fda8ff`, `c28e95f`, and `7414cc9c`: MSAA & combat rules/input buffer foundations, independent reproduction of `Esc → Home` leftover visuals and early-Start uncompiled-shader defects, `resetCombatVisuals()`, `requestStart()` launch gating, `compileItemKey` deduplication, 11 warmup unit tests (`qa/junie-warmup.cjs`), lifecycle/readiness/timing harnesses, and initial English competition package drafts. |
| **Codex** | Historical V7 single-file engine, Blender character rigs (`19d9d783`), opening/combat polish (`4455db3`), single 5-mesh `pinion`-weighted Linn wing animation system (`82ca2d21`, preserved on tag `codex-handoff-20261218`), and earlier QA/gallery scripts. |
| **Antigravity** | Volumetric Atomic Finale (`src/atomic.js`), Blender 4.2.9 LTS model/VFX overhaul (`32` meshes in `models/vfx_pack.glb`), single-scene direct-menu cut, 4-stage Starfire / dual evolutions / ultimates rebuild, Klatt/Rosenberg demon voice synthesis (`847b04e`), workspace cleanup (`d66c962`), diagnosis and fix of the 90-second occlusion timeout & parallel ANGLE/shadow warmup (`0a488e3d`), Apache-2.0 `LICENSE`/`NOTICE`/SIL OFL 1.1 compliance, local English submission package, and full 16-category offline maximum audit. |
| **Muse** | **None.** Role previously documented as a planned orchestration/strategy option; zero Muse handoff or Muse contribution exists in this repository. |

---

### 3B. Bonus Track Draft — Best AI-Powered Workflow Story

**Core Thesis:** *Automated tests alone built a technically green prototype the human owner rejected five times; disciplined human taste gates paired with specialized, independently audited AI agents—anchored by JetBrains Junie's defect-reproduction and warmup-verification loop—turned that rejection into a verified single-file 3D aerial boss duel without paid APIs or fake claims.*

1. **Human Authority Over Metrics:** When automated tests reported green builds on V5–V7, the owner rejected placeholder openings, ugly basic attacks, duplicate wings, and synthetic monster voices from live screenshots. Every agent was bound by a written freeze/approval rule (`AGENTS.md`, `.junie/guidelines.md`): visual/audio quality is judged by human eyes and ears, never test pass counts.
2. **Specialized Multi-Agent Continuity (Zero Overwrite, Strict Attribution):**
   - **Codex** built the V7 single-file engine, Blender character rigs (`19d9d783`), and the single 5-mesh `pinion`-weighted Linn wing animation system (`82ca2d21`).
   - **Antigravity** sculpted 32 Blender 4.2.9 LTS VFX/evolution meshes, built the volumetric Atomic Finale, cut the laggy dual-scene opening into a direct single-scene menu, and rebuilt Vesper's voice using read-only audited MIT Klatt/Rosenberg vocal-tract DSP (`847b04e` — owner-approved & frozen).
   - **JetBrains Junie** (`4fda8ff`, `c28e95f`, `7414cc9c`) acted as independent quality engineer: it reproduced two subtle bugs on the frozen baseline—lingering combat pools on `Esc → Home` (`qa/junie-lifecycle-repro-20261219/receipt.json`) and early Start entering play with `114` uncompiled shaders & `36` textures (`qa/junie-start-repro-20261219/receipt.json`)—then engineered `resetCombatVisuals()`, `requestStart()` launch gating, `compileItemKey` shader deduplication, and 11 deterministic warmup unit tests (`qa/junie-warmup.cjs`).
   - **Antigravity Continuation** diagnosed Junie's 90-second timing timeout (proving hidden-tab `rAF` throttling rather than a foreground hang), added parallel ANGLE + shadow/PSO pre-warming (`0a488e3d`), resolved Apache-2.0 + SIL OFL 1.1 compliance (`cb570bb`), and ran two rounds of microscopic cross-browser audits that caught and fixed 8 real UX/Booth/accessibility/touch defects without altering the frozen visual/audio baseline.
   - **Muse:** Zero handoff or contribution (disclosed honestly rather than inflated).
3. **Verifiable Before/After Engineering Receipts:**
   - Warm Start click-to-HUD: `428 ms` (pre-single-scene) → **`2.2–2.8 ms`** (`10.7–13.1 ms` 2-rAF) on Chrome & Edge.
   - Duel Frame 5 shadow-shader hitch: `377.4 ms` → **`4.0 ms`** (`94×` reduction).
   - Atomic Finale peak frame time: `484.7 ms` → **`60.6–66.7 ms`**.
   - Booth 3-Btn reliability: `100/100` rapid restarts (`0.0 MB` heap drift, `178` geo / `49` tex flat), `0` `Q`/`SHIFT` prompt leaks, Divine Counter Smart Spell priority, WCAG modal dialog focus trap/restore, `#alias` Enter submit, and canvas touch hold-fire/skip verified across Chrome & Edge.
4. **Radical Honesty Guardrail:** Every open human gate (uncoached playtesting, human audio listening, non-RTX hardware, physical monitor ghosting, legacy `qa/test.cjs:8` failure, and unpublished external links) is explicitly labeled **UNVERIFIED / PENDING** rather than hidden.

---

## 4. Verified Build & Championship Maximum Audit Snapshot

- **Branch:** `junie/competition-readiness`
- **Canonical single-file HTML:** `AETHERBOUND.html` — **11,215,618 bytes**, deterministic SHA-256 **`b0ff4b55933699e537fc6e853aa65515f3571c435942116b55c9678a3c684ffd`** (verified byte-identical across consecutive `node build.cjs` rebuilds; `+1,308` bytes vs. `6639a210` solely for an inline base64 SVG data-URI `<link rel="icon">` favicon in `src/page.html` that eliminates root `/favicon.ico` `404` logs on GitHub Pages; zero visual/audio/gameplay change). Re-verified on `b0ff4b55` across static audit (`0` HTTP hits), `8/8` source, `11/11` warmup, `6/6` browser core, `28/28` options, `5/5` wings, `5/5` Atomic Finale (`p99 6.3 / max 66.8 ms`), Chrome & Edge `junie-lifecycle` (`3/3` + staged Victory + Retry), `junie-start-ready` (`0` queued shaders/textures), offline Chrome & Edge SVG favicon smoke, and live incognito Chrome & Edge GitHub Pages (`0` console/page errors, `0` 404s, `0` external requests).
- **License & notices:** Root [LICENSE](LICENSE) (official Apache-2.0, `Copyright 2026 Raka Irsan Pratama`), [NOTICE](NOTICE), `package.json` (`"license": "Apache-2.0"`), Three.js `0.187.0` (`MIT`), and verbatim **SIL OFL 1.1** text in [fonts/LICENSES.txt](fonts/LICENSES.txt) (all embedded inside `AETHERBOUND.html`). Zero LYGIA code; zero secret tokens or personal data in tracked files or `.junie/guidelines.md`.
- **Test machine:** Windows, AMD Ryzen 7 7445HS (12 threads), 32 GB RAM, NVIDIA GeForce RTX 4050 Laptop GPU (ANGLE D3D11), Google Chrome `159.0.8154.59`, Microsoft Edge `159.0.4402.55`.
- **Championship offline maximum audit on `6639a210` (zero video recording, `offline: true`, `0` external requests, `0` page/console/WebGL errors):**
  - **Static & source suites:** `126` JS/CJS + `7` Python + `4` GLB + `12` WOFF2 + `60` audio clips (`0` errors, `0` external URLs outside license comment); `8/8` `qa/polish-tests.cjs source` (`52/52` engine tests, rules, `12/12` boss tells, `5`-tier balance) + `11/11` `qa/junie-warmup.cjs`.
  - **Chrome & Edge micro-detail, edge-case & core audits (`0` defects):** `micro-audit.json` (Booth 3-Btn Divine Counter Smart Spell + zero `Q`/`SHIFT` leakage, `#modal` `role=dialog` / focus entry / Tab trap / opener restore, `#alias` Enter save, canvas touch hold-fire/release, mid-duel control switch, simultaneous multi-key spam, blur during Atomic Finale, `QuotaExceededError` save fallback, Records confirm cancel/accept, `0` sibling HUD overlaps across `5` viewport/scale configs); `edge-case-audit.json` (`7/7` edge cases); `max-audit-both-core.json` (`10/10` Klatt voices, `5/5` original wings, adaptive `.92 → .72` + manual lock, `6` reset paths, `3×3` a11y layout).
  - **Browser suites & 100 rapid restarts:** `6/6` `qa/polish-tests.cjs browser`; Chrome & Edge `junie-lifecycle` & `junie-start-ready` (`0` queued shaders/textures); `28/28` `wing-options`; `5/5` `wing-trace`; `5/5` `atomic-verify` (`p50 6.1 / p99 6.3 / max 66.7 ms`); `100/100` rapid restarts verified on `b82b4aab` (`178` geo / `49` tex / `86` progs / `0.0 MB` heap drift, `p99 6.2 ms`).
  - **Cold / warm Start (verified on `b82b4aab`, identical startup path in `6639a210`; Chromium shader disk cache disabled, OS GPU driver cache uncontrolled):** Chrome cold `clickToHud 4,944.0–5,370.4 ms` (`clickToTwoRaf 5,693.8–6,122.7 ms`), warm **`2.7–2.8 ms`** (`13.1 ms` 2-rAF); Edge cold `clickToHud 4,192.6–4,490.5 ms` (`clickToTwoRaf 4,786.0–5,075.6 ms`), warm **`2.2–2.3 ms`** (`10.7–12.5 ms` 2-rAF).
  - **Unrecorded Booth 3-Btn Victory runs on `6639a210` (`qa/antigravity-max-audit-20261219/booth-victory-both.json`):** Victory + Atomic Finale + clean reset on Chrome (`100.93 s` real / `94.15 s` sim, `157,010` pts, `49 HP`, `52` combos, `5` parries, `2` ults, `p50 6.1 / p95 6.2 / p99 12.1 ms`, `max 297.1 ms`, `over33: 11 / 16,033` frames) and Edge (`113.74 s` real / `107.38 s` sim, `158,342` pts, `69 HP`, `52` combos, `4` parries, `2` ults, `p50 6.1 / p95 6.2 / p99 12.1 ms`, `max 260.6 ms`, `over33: 8 / 18,263` frames).
- **Legacy known pre-existing failure:** `qa/test.cjs:8` (`got Defeat, expected Victory`, pre-existing prior to Codex/Junie/Antigravity continuation; documented transparently).

---

## 5. Pending Items (Required Before Any External Submission)

The following items are **STILL PENDING / UNVERIFIED** and must not be claimed as complete:

1. **Human playtesting:** Uncoached first-time booth visitors and experienced players testing comprehension, difficulty fairness, fun, and real queue turnaround time.
2. **Human audio listening:** Direct listening by human ears on booth speakers and headphones across title, stacked combat, Klatt demon voices, ultimates, and Atomic Finale.
3. **Weaker booth hardware verification:** Live runs on non-RTX-4050 / integrated-GPU laptops to verify cold start, adaptive quality drop, and frame pacing.
4. **Physical monitor motion/ghosting check:** Direct visual inspection on physical display hardware.
5. **Public demo URL & offline Release:** **LIVE (Gates 3B & 4 complete 2026-12-19):** Live judge demo https://roxy4798.github.io/aetherbound/ (Actions deploy `50461261219`, HTTP `200`, served body `11,215,618` bytes / SHA-256 `b0ff4b55933699e537fc6e853aa65515f3571c435942116b55c9678a3c684ffd` exact match, `8,375,313` gzip wire bytes, `0` external host requests, `0` favicon `404`s, `0` console/page errors in incognito Chrome `159` & Edge `159`) and public GitHub Release `v1.0.0-submission` (https://github.com/roxy4798/aetherbound/releases/tag/v1.0.0-submission) attaching `AETHERBOUND.html` + `SHA256SUMS.txt`.
6. **Public `<3 min` gameplay video:** Intentionally unrecorded per owner no-recording hold; storyboard is prepared in [COMPETITION-PACKAGE.md](COMPETITION-PACKAGE.md).
7. **Official contest rules & JetBrains-tool eligibility check:** Final re-check against live Cloud9 × JetBrains Devpost rules before deadline (WebStorm IDE usage is not claimed; Junie commits are verified locally).
8. **Git commit history metadata check:** **RESOLVED VIA OPTION 2 CLEAN EXPORT (Gate 3):** Public repository https://github.com/roxy4798/aetherbound was published from `C:\AETHERBOUND-public-export` using owner's GitHub noreply email (`178382217+roxy4798@users.noreply.github.com`, zero personal email exposed), while `C:\AETHERBOUND` remains untouched locally (`0` remotes).
