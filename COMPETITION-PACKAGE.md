# AETHERBOUND — Competition Presentation Package (Judge-First Draft)

**Competition presentation package — PUBLIC REPO (GATE 3), LIVE GITHUB PAGES DEMO (GATE 4, `0` ERRORS) & RELEASE `v1.0.0-submission` (GATE 3B) COMPLETE; VIDEO (GATE 5), DEVPOST SUBMISSION (GATE 6) & MUSE HANDOFF NOT EXECUTED.**
This document tracks verified offline and live GitHub Pages evidence (`https://github.com/roxy4798/aetherbound` · `https://roxy4798.github.io/aetherbound/` · Release `v1.0.0-submission`) for the canonical build `AETHERBOUND.html` (`b0ff4b55...`). Separate owner authorization remains required before `<3 min` video capture/upload, Devpost submission, or Muse handoff.

---

## 1. Candidate Identification & Frozen Owner Baseline

| Field | Verified Local Value |
|---|---|
| Competition target | Cloud9 × JetBrains Hackathon 2026 — Category 3: Event Mini Game (rules/deadline re-check still required before submission) |
| Owner-approved visual/audio baseline | Commit `847b04e74e4b2660eb9dd91d7cc98fb2f1837949`, `AETHERBOUND.html` SHA-256 `cc6a90c37453dc8a0234c6e0bdadf8b326b810f7a6cb6da033b02f5f68f7ad8e` (frozen by owner verdict on 2026-12-19; no visual/audio redesign permitted without material defect evidence) |
| Current verified candidate HTML | `C:\AETHERBOUND\AETHERBOUND.html` — **11,215,618 bytes**, deterministic SHA-256 **`b0ff4b55933699e537fc6e853aa65515f3571c435942116b55c9678a3c684ffd`** (`+1,308` bytes vs. `6639a210` solely for inline SVG data-URI favicon in `src/page.html`; verified byte-identical across rebuilds, offline `file://` & live GitHub Pages, `0` external requests, `0` console/page/404 errors, Apache-2.0 + MIT + full SIL OFL 1.1 notices embedded) |
| Project license & notices | **Apache-2.0** (`Copyright 2026 Raka Irsan Pratama`, root [LICENSE](LICENSE), [NOTICE](NOTICE), `package.json`); bundled Three.js `0.187.0` (`MIT`); embedded fonts (`SIL OFL 1.1`, full text in [fonts/LICENSES.txt](fonts/LICENSES.txt)) |
| Test hardware & browsers | Windows laptop, AMD Ryzen 7 7445HS (12 threads), 32 GB RAM, NVIDIA GeForce RTX 4050 Laptop GPU (ANGLE D3D11), Chrome `159.0.8154.59` & Edge `159.0.4402.55` |
| Identity & invariants preserved | Celestial, non-demonic Linn vs. demon boss Vesper; single original 5-mesh `pinion`-weighted Linn wing rig (zero duplicates); approved Atomic Finale preserved; 3 working menu selectors (`SKY ROUTE`, `LOADOUT`, `CONTROLS`); zero LYGIA code; zero Unity; zero paid APIs |

---

## 2. Judge-First Proposition

> **AETHERBOUND: Infernal Ascension** is a zero-install, offline single-file WebGL2 aerial boss duel built for high-throughput event booths. Players fly as **Linn**, a celestial Seraph Bearer, against **Vesper**, an adaptive three-phase demon boss, weaving four-stage melee/ranged Starfire chains, elemental combinations, original-wing parries, super-power evolutions (`SERAPHIM SOVEREIGN` vs. `ABYSSAL ARCHFIEND`), an interactive `Divine Ascension` / `Solar Judgement` ultimate, and a volumetric Atomic Finale into a sub-3-minute turn that resets cleanly for the next visitor.

**Observed on candidate `6639a210` (automated offline tests; human playtest UNVERIFIED):**
- **Direct-to-Arena entry:** Opens directly to the live 3D Meridian Sanctum menu with Linn and Vesper visible from frame 1 (no splash wait or removed opening sequence).
- **Warm Start:** `2.2–2.8 ms` click-to-HUD (`10.7–13.1 ms` to two post-HUD rAFs) on Chrome and Edge (`b82b4aab` timing receipts; identical startup path in `6639a210`).
- **Cold Start (empty profile, Chromium shader disk cache disabled; OS/GPU driver cache uncontrolled):** `4.19–4.49 s` click-to-HUD (`4.79–5.08 s` to two rAFs) on Edge and `4.94–5.37 s` click-to-HUD (`5.69–6.12 s` to two rAFs) on Chrome, entering play with **zero** remaining queued shaders, **zero** remaining queued textures, and pre-warmed shadow-depth shaders.
- **Live unrecorded Booth 3-Btn Victory duels on `6639a210` (`qa/antigravity-max-audit-20261219/booth-victory-both.json`):** Automated bot victory on **Chrome** in **94.15 s sim / 100.93 s real** (`49 HP`, `157,010` pts, `52` combos, `5` parries, `2` ultimates, `p50 6.1 / p95 6.2 / p99 12.1 ms`, `max 297.1 ms`, `over33: 11 / 16,033` frames) and **Edge** in **107.38 s sim / 113.74 s real** (`69 HP`, `158,342` pts, `52` combos, `4` parries, `2` ultimates, `p50 6.1 / p95 6.2 / p99 12.1 ms`, `max 260.6 ms`, `over33: 8 / 18,263` frames), both ending in full Atomic Finale + clean next-player reset (`HP 100`, `score 0`, `phase 0`, `atomic: false`, `evo: 0`).

---

## 3. Verified Controls & Player Loop (Observed on `6639a210`)

Verified through `qa/wing-options.cjs` (28 option cycles, 3 Sky Routes, 3 Loadouts, 2 Control Modes), `qa/booth-prompts.cjs`, `qa/opening-flow.cjs`, `qa/antigravity-max-audit-20261219/micro-audit.json`, and `qa/antigravity-max-audit-20261219/booth-victory-both.json`:

| Context | Verified Input | Observed Behavior on `6639a210` |
|---|---|---|
| Title Menu | `SKY ROUTE` / `LOADOUT` / `CONTROLS` arrows or keyboard (`aria-live`); `Take Flight` / `Enter` | Cycles Dawn/Tempest/Solstice (live sky/fog/light change), Vanguard (`+25%` Nova `156.25` & Counter `356.25`), Tempest (`-22%` Frost `6.63 s` / Storm `7.41 s`), Eclipse (`+25%` Rift `22.8` / `+30%` Ascension `4.16`), and Standard vs. Booth 3-Btn. Early Start queues cleanly (`Launching Duel…`); early Options (`#motion`, `#scale`, `#quality`) preserved across hydration. |
| Booth 3-Btn (Event Default Option) | Mouse/touch + hold/release `LMB`, `RMB`, `E` or `MMB`, `Space` | `LMB` (or touch drag/hold on canvas) 4-stage Starfire / Charged Nova; `RMB` Phantom Dash; `E` / `MMB` Smart Contextual Spell (auto-prioritizes Interrupt → Divine Counter after parry → Shatterstorm → Cosmic Collapse → Phantom Execution, with zero `Q`/`SHIFT` prompt leakage); `Space` Celestial Shield parry or `Divine Ascension` → `Solar Judgement` when full. |
| Standard (Full 7-Key) | Mouse / `WASD` + `LMB`/`J`, `RMB`/`K`, `Q`, `E`, `Shift`, `G`, `Space`/`V`, `R`, `F`/`Tab` | Full manual control over Starfire/Nova, Dash, Glacial Lance (`Q`), Thunderfall (`E`), Astral Blade (`Shift`), Void Rift (`G`), Celestial Shield (`Space`/`V`), Divine Ascension → Solar Judgement (`R` → `R`), and Lock-On toggle (`F`/`Tab`). |
| Modals / Pause / Ending / Reset | `Esc`, `Tab` (dialog focus trap), `Enter` in `#alias`, `Home`, `Restart`, `Space`/`Click`/`Touch` skip after finale impact | `#modal` carries `role=dialog aria-modal=true`, auto-focuses on open, traps `Tab`, and restores opener focus on `Esc`; pressing `Enter` in `#alias` submits booth record; `Home` clears all combat/evolution/boundary/HUD states across repeated cycles; Atomic Finale skips cleanly after `t >= 1.35 s`; `Restart` restores `HP 100`, `score 0`, `phase 0`. |

**Loop:** Choose profile (or click `Take Flight` immediately) → Aerial duel with telegraphed boss attacks and elemental combos → Super-power evolutions & interactive `Divine Ascension` / `Solar Judgement` → Killing blow → Atomic Finale → Victory/Defeat result & per-route local leaderboard → Instant `Restart` for next visitor.

---

## 4. Evidence-Backed AI Workflow Story (Bonus Track Readiness)

Every statement below separates contributors strictly and cites verifiable local commits and receipts. **Not yet published; no external URL exists.**

1. **Human Direction & Freeze Gates (Owner):** Defined the celestial Linn vs. demon Vesper concept, rejected placeholder openings and primitive move shapes, enforced the single original Linn wing rule (no duplicate wings), approved the Atomic Finale as the visual quality benchmark, and froze the `847b04e` / `cc6a90c3` visual/audio baseline on 2026-12-19 with a strict no-recording, no-deploy, no-cost, zero-LYGIA boundary.
2. **V7 Foundation & Single-Wing Rig (Codex):** Built the V7 single-file engine, Blender character rigs (`19d9d783`), opening/combat polish (`4455db3`), and single 5-mesh `pinion`-weighted Linn wing animation system (`82ca2d21`, preserved on tag `codex-handoff-20261218`).
3. **Visual/Audio Overhaul & Opening Cut (Antigravity):** Added the volumetric Atomic Finale (`src/atomic.js`), expanded `models/vfx_pack.glb` via Blender 4.2.9 LTS portable to 32 sculpted meshes (`11,762` tris), eliminated the redundant `haven` opening scene into a unified single-scene menu, rebuilt 4-stage Starfire basic attacks, Linn (`SERAPHIM SOVEREIGN`) & Vesper (`ABYSSAL ARCHFIEND`) evolutions/ultimates, and replaced Vesper's demon voice via read-only audited MIT Klatt/Rosenberg vocal-tract DSP (`audio/render.py`, `60` local 24 kHz clips, `0` clipping) in commit `847b04e`, followed by workspace cleanup (`d66c962`, `-1.02 GB` unreferenced temp/autosave files).
4. **Defect Reproduction, Lifecycle Cleanup & Warmup Engineering (Junie):** On branch `junie/competition-readiness` (commits `c28e95f` and `7414cc9c`), Junie independently reproduced two subtle offline defects on the approved baseline—lingering combat pools on `Esc → Home` (`qa/junie-lifecycle-repro-20261219/receipt.json`) and early Start entering play with `114` shaders and `36` textures still uncompiled (`qa/junie-start-repro-20261219/receipt.json`)—implemented `resetCombatVisuals()`, queued-launch gating (`requestStart()`), `compileItemKey` variant deduplication, 11 deterministic warmup unit tests (`qa/junie-warmup.cjs`), browser lifecycle/readiness/timing harnesses, and the initial competition drafts before hitting credit limits.
5. **Root-Cause Diagnosis, Parallel Warmup & Final Verification (Antigravity Continuation):**
   - **Diagnosed Junie's 90-second timing timeout:** Proved `8fcbf773` did not hang in foreground (`4/4` timing runs passed in `41 s`), while reproducing a `100%` stall when another window/tab occluded Chrome (`progs` frozen at `38` for `8 s`) because `qa/junie-start-timing.cjs` lacked occlusion/backgrounding flags and `build.cjs`/`src/main.js` yielded only on `requestAnimationFrame`.
   - **Fixed 4 proven engineering defects without altering approved visuals/audio:** (a) added hidden-tab `setTimeout` fallback in `build.cjs` and `src/main.js` plus `bringToFront()`/backgrounding flags in `qa/junie-start-timing.cjs`; (b) fixed render-target cleanup (`renderer.setRenderTarget(prevTarget)` immediately after synchronous `compileAsync` submission); (c) fixed early `#start` parse-window click race (`src/page.html`) and extended `resetCombatVisuals()` to clear `horizon`, `chargeLight`, and evolved HUD flags; (d) switched queued-launch warmup to submit remaining shaders in one parallel ANGLE `compileAsync` batch, skipped wasted Title rendering during queued launch (`-1,055 ms`), and added a one-shot pre-duel shadow/PSO warmup pass.
   - **Measured before/after impact on RTX 4050 Laptop:** Cold `clickToTwoRafMs` on Chrome dropped from `9,728–9,805 ms` (Junie 3-item `535f9852`) and `5,765–7,145 ms` (Junie 12-item `8fcbf773`) to **`5,881–6,068 ms`** on `922dd8e2` (Edge: **`4,672–4,993 ms`**, faster than even un-warmed approved `5,031 ms`); Duel Frame 5 shadow-shader hitch dropped **`377.4 ms → 4.0 ms`**; Atomic Finale peak frame time dropped **`484.7 ms → 66.7 ms`**; full 102.9 s Booth 3-Btn Victory duel ran **`0` frames over `33.3 ms`** (`max 30.2 ms`, `p99 6.2 ms`).
6. **Audited External References (Read-Only MIT/Zlib, Zero npm Installs, Zero LYGIA Code):** Documented with commit hashes, licenses, rejected scripts/packages, and A/B receipts in [AI-SKILLS-REGISTRY.md](AI-SKILLS-REGISTRY.md).

---

## 5. Judge Screenshot Pack (Local Stills Already Verified on Current & Approved Builds)

Per owner instruction, **no showcase videos were recorded**. Existing verified stills ready for judge review once owner authorizes packaging:

| Judge Question | Verified Local Still | Build Scope & Honesty Note |
|---|---|---|
| What is the game & how do I start? | [menu.png](qa/antigravity-final-lifecycle-20261219/menu.png) | Captured on `922dd8e2` (visuals/audio unchanged in `6639a210`) — live 3D title menu with Linn, Vesper, 3 selectors, and `Take Flight`. |
| Does returning to menu clear combat cleanly? | [title-after-rift-3.png](qa/antigravity-final-lifecycle-20261219/title-after-rift-3.png) | Captured on `922dd8e2` (lifecycle re-verified `0` defects on Chrome & Edge in `6639a210`) — menu after 3rd combat → Esc → Home cycle (`0` leftovers). |
| How do attacks, evolutions & ultimates look? | [compare-evoult.jpg](qa/wings/evoult/compare-evoult.jpg) | Approved baseline `cc6a90c3` (visuals/audio unchanged in `6639a210`); shows Basic Attacks, Evolutions, Linn & Vesper Ultimates. |
| What is the signature climax? | [staged-atomic-finale.png](qa/antigravity-final-lifecycle-20261219/staged-atomic-finale.png) & [sequence.jpg](qa/atomic/sequence.jpg) | Volumetric Atomic Finale (`stagedFinalBlow: true` still; `5/5` cycles re-verified on `6639a210` at `max 66.7 ms`). |
| Does an encounter reset cleanly for the next visitor? | [staged-victory.png](qa/antigravity-final-lifecycle-20261219/staged-victory.png) & [retry-after-victory.png](qa/antigravity-final-lifecycle-20261219/retry-after-victory.png) | Victory result and fresh Retry state (`HP 100`, `score 0`, `02:30`, `0` victory motes; re-verified on `6639a210`). |

---

## 6. Planned <3-Minute Demo Video Storyboard (PLANNED ONLY — NOT RECORDED)

Keep ready for execution **only after owner lifts the no-recording hold** and completes human playtesting/audio review:
- `0:00–0:08`: Live 3D menu (`Dawn` → `Tempest` / `Booth 3-Btn` toggle) and `Take Flight`.
- `0:08–0:35`: Real human player flying, 4-stage Starfire chain, Phantom Dash, and original-wing Celestial Shield parry.
- `0:35–1:05`: Elemental combo payoffs (`Shatterstorm`, `Cosmic Collapse`) and Vesper Phase 2/3 `ABYSSAL ARCHFIEND` evolution + Klatt demon roar.
- `1:05–1:35`: Full `SERAPHIM SOVEREIGN` evolution, `Divine Ascension`, and interactive `Solar Judgement` beam.
- `1:35–2:05`: Natural killing blow, Atomic Finale mushroom column, Victory grade/score, and immediate `Restart` proving clean next-player state.
- `2:05–2:25`: Concise human + AI workflow attribution card (Owner / Codex / Junie / Antigravity, local offline single-file HTML, Blender 4.2.9 LTS).

---

## 7. Independent Skeptical Mock Judging (Blunt Evidence-Anchored Scorecard)

This is a **harsh internal readiness review**, NOT an official judge score and NOT a win prediction. Rules summary from [COMPETITION-SCORING.md](COMPETITION-SCORING.md): pass/fail eligibility gate (theme + qualifying JetBrains tool + significant post-2026-11-17 update), then **five equally weighted criteria (`20%` each)** with tie-break order **Technological Implementation → Design → Potential Impact → Quality of the Idea → Presentation**, plus optional **Best AI-Powered Workflow Story** bonus track.

| Criterion / Track | Blunt Mock Score | Verified Strength on `6639a210` | Plausible Judge Score-Loss Reasons | Concrete Mitigation Before Submission |
|---|---|---|---|---|
| **Eligibility Gate (Pass/Fail)** | **HOLD (Video & Rules Re-Check Pending)** | Real JetBrains Junie commits (`4fda8ff`, `c28e95f`, `7414cc9c`), `.junie/guidelines.md`, major Dec 2026 overhaul, public GitHub repo `https://github.com/roxy4798/aetherbound` (`Apache-2.0` auto-detected, `0` secrets, noreply author), live no-login GitHub Pages demo `https://roxy4798.github.io/aetherbound/` (`HTTP 200`, `0` console/page/404 errors, byte-identical `b0ff4b55`), and public Release `v1.0.0-submission`. | No `<3 min` public YouTube gameplay video yet (Gate 5) and Devpost form not submitted yet (Gate 6); WebStorm IDE not claimed (Junie only). | Re-confirm Junie eligibility under live Devpost rules; execute Gates 2, 5 (video), and 6 (Devpost) in [PUBLISH-PLAN.md](PUBLISH-PLAN.md). |
| **1. Technological Implementation *(Tie-Breaker #1)*** | **8.5 / 10** | `11.21 MB` single-file offline WebGL2 HTML (`file://`, `0` requests, `0` errors), 32 Blender GLB meshes, 60 Klatt/DSP clips, `14/14` verification suites + `100/100` Chrome & Edge restarts (`0.0 MB` heap drift, `178` geo / `49` tex flat), `5/5` Atomic Finale (`max 66.7 ms`), `8` proven defects caught & fixed across 2 audit rounds (`cb570bb` + `6639a210`). | Cold empty-profile Start still takes `4.19–5.37 s` (`clickToHud` on RTX 4050 ANGLE D3D11); occasional single mid-combat frame spike (`260–297 ms` over `16k–18k` frames in Booth Victory runs); **weaker iGPU booth hardware is UNVERIFIED**; legacy `qa/test.cjs:8` still fails pre-existing. | Test on at least one non-RTX booth laptop; keep cold vs. warm bounds disclosed honestly; note legacy `qa/test.cjs:8` status transparently. |
| **2. Design** | **7.0 / 10 *(human-capped)*** | 5-tier balance proves idle/LMB-spam lose while combo play wins; `28/28` option cycles; Booth 3-Btn `smartSpell()` now triggers Divine Counter cleanly with `0` `Q`/`SHIFT` prompt leakage; WCAG modal dialog ARIA/focus trap/restore, `#alias` Enter submit, and canvas touch fire/skip fixed; repeated resets clean. | **HIGHEST SCORE-LOSS RISK:** Zero uncoached human playtests and zero human audio-listening checks. Automated bot wins verify mechanics and resets, NOT human fun, difficulty fairness, readability under pressure, or first-time uncoached comprehension. | Run 2–3 real uncoached human booth trials (novice + experienced) and listen directly on speakers and headphones before video capture. |
| **3. Potential Impact** | **7.0 / 10 *(field-capped)*** | Zero-install single-file offline HTML (`file://` or GitHub Pages), `2.2–2.8 ms` warm Start, `100.9–113.7 s` automated Booth 3-Btn Victory + clean reset (`<3 min`), Booth 3-Btn + touchscreen + accessibility toggles built in. | Real booth queue turnover, uncoached comprehension, and non-RTX booth laptop stability remain **UNVERIFIED**. | Time a real human cold-open → duel → score → next-visitor reset on target booth hardware. |
| **4. Quality of the Idea** | **8.0 / 10** | Original celestial Linn (non-demonic, single 5-mesh wing rig continuity across Shield & Ascension) vs. adaptive demon boss Vesper (`ABYSSAL ARCHFIEND`), elemental combos, Klatt vocal-tract demon roars, and volumetric Atomic Finale inside one portable HTML file. | Voluntary replay appeal and originality perception cannot be proved by automated harnesses alone; judges who do not play must see the full fantasy payoff in the first 30–60 seconds of video. | Open the `<3 min` video straight on the live 3D arena, showcase original-wing parry + Klatt roar + Atomic Finale clearly. |
| **5. Presentation** | **7.0 / 10 *(video-gated)*** | Live public repo (`https://github.com/roxy4798/aetherbound`) with inline hero stills, live no-login GitHub Pages judge demo (`https://roxy4798.github.io/aetherbound/`, verified Chrome & Edge incognito), consistent English docs (`0` broken links), separate honest attribution, complete `2:40` storyboard + VO script. | **MAJOR CURRENT GAP:** No `<3 min` public gameplay video yet (per owner no-recording hold). Judges are NOT required to run the game and may score Presentation heavily on the video. | After human playtest & audio sign-off (Gate 2), lift no-recording hold and publish real `60 fps` `<3 min` video with live audible mix (Gate 5). |
| **Bonus: Best AI-Powered Workflow Story** | **8.0 / 10 *(URL-gated)*** | Concrete evidence-backed story: human taste rejections overriding green automated tests; JetBrains Junie independently reproducing `Esc → Home` pool leaks and `114` uncompiled shaders (`c28e95f`, `7414cc9c`, `qa/junie-*.cjs`, `.junie/guidelines.md`); measurable before/after fixes (`377.4 → 4.0 ms` shadow spike, `484.7 → 66.7 ms` Atomic peak, `8` proven micro-audit defects); strict Owner/Junie/Codex/Antigravity/Muse(`None`) separation. | No published case-study URL/video yet; squashed single-commit public export does not show a multi-commit GitHub graph unless a redacted commit ledger is included; WebStorm IDE not claimed (Junie only). | Publish the case study (Section 3B of `SUBMISSION-DRAFT.md` / repo `AI_SHOWCASE.md` + `2:18–2:32` video segment) with optional redacted local commit ledger. |

---

## 8. Open Owner Gates Before Any External Action

Detailed local publish execution blueprint, historical commit-email options, verified clean public export (`C:\AETHERBOUND-public-export`, `222` files / `64.87 MiB`), GitHub Pages demo plan, `<3 min` YouTube storyboard & VO script, Devpost submission draft, and 6 separate approval gates are documented in [PUBLISH-PLAN.md](PUBLISH-PLAN.md).

1. **Human playtest & human audio/motion review** (novice + experienced players, speakers + headphones, physical monitor ghosting check).
2. **Weaker booth device check** (non-RTX-4050 hardware).
3. **Project license, public repo, live demo & Release `v1.0.0-submission`** — **COMPLETED (Gates 1, 3, 3B & 4):** official Apache-2.0 root [LICENSE](LICENSE), [NOTICE](NOTICE), verbatim SIL OFL 1.1 text in [fonts/LICENSES.txt](fonts/LICENSES.txt), public repo `https://github.com/roxy4798/aetherbound` (`Apache-2.0` auto-detected, noreply author, `0` secrets), live GitHub Pages demo `https://roxy4798.github.io/aetherbound/` (`HTTP 200`, byte-identical `b0ff4b55`, `0` console/page/404 errors in incognito Chrome & Edge), and public GitHub Release `v1.0.0-submission` (`AETHERBOUND.html` + `SHA256SUMS.txt`).
4. **Official rules & JetBrains-tool eligibility check** against the live Cloud9 × JetBrains Devpost rules before internal target `11 Jan 2027` / deadline `13 Jan 2027 02:00 WIB`.
5. **Remaining explicit separate owner approvals:** Gate 2 (human playtest/audio/weaker-hardware verdict), Gate 5 (lifting no-recording hold + `<3 min` YouTube video), Gate 6 (Devpost final submission), or Muse handoff.
