# AETHERBOUND — Redacted Local Development Commit Ledger

> **Purpose:** This public repository was exported cleanly from the local development archive (following Option 2 in [PUBLISH-PLAN.md](PUBLISH-PLAN.md)) so that (1) personal commit email addresses are not exposed publicly and (2) heavy legacy capture videos (`>100 MiB`, e.g., `qa/v6-gameplay.mp4`) and historical `v1`–`v8` archives (`2.58 GiB` `.git` pack) do not breach GitHub repository size limits.
>
> **Privacy & Honesty Notice:** Every commit hash, date, and subject below comes verbatim from the local `junie/competition-readiness` branch (`31` commits from `2026-12-16` through `2026-12-19`, all post-`2026-11-17`). Email addresses, local machine paths beyond repository scope, and session identifiers are omitted. Separate contributor roles are preserved honestly; **Muse has zero commits and zero handoffs.**

---

## Contributor Role Summary

| Contributor | Role in Local Development Ledger |
|---|---|
| **Owner (`Raka Irsan Pratama`)** | Creative direction, character/boss identity, visual/audio rejection & freeze verdicts (`2026-12-19`), single original-wing rule, Apache-2.0 license choice, and sole release/submission authority across all commits. |
| **Codex** | V1–V7 offline single-file engine, Blender character rigs (`19d9d78`), V7 opening/combat polish (`4455db3`), and single 5-mesh `pinion`-weighted Linn wing animation system (`82ca2d2`). |
| **JetBrains Junie** | Early MSAA/combat/input foundations (`4fda8ff`), independent offline defect reproduction (`Esc → Home` pools & `114` uncompiled shaders), `resetCombatVisuals()`, `requestStart()`, `compileItemKey`, 11 warmup unit tests (`qa/junie-warmup.cjs`), lifecycle/readiness/timing harnesses, and initial competition drafts (`c28e95f`, `7414cc9`). *(WebStorm IDE not claimed.)* |
| **Antigravity** | Volumetric Atomic Finale (`fe79f85`), Blender 4.2.9 LTS model & 32-mesh VFX overhaul (`d739bb7`–`0fb7b32`), single-scene direct-menu cut, 4-stage Starfire / dual evolutions / ultimates, Klatt/Rosenberg demon voices (`847b04e`), occlusion-timeout diagnosis & parallel ANGLE warmup (`0a488e3`), Apache-2.0/SIL OFL 1.1 compliance (`cb570bb`), 8 micro-audit UX/Booth/a11y/touch fixes (`62ff7d9`), and clean public export packaging (`fdffb24`–`32e6c2c`). |
| **Muse** | **None.** Zero commits, zero code, zero assets, zero handoff. |

---

## Chronological Local Commit Timeline (`2026-12-16` to `2026-12-19`)

| # | Local SHA | Date | Primary Contributor | Exact Local Commit Subject |
|---|---|---|---|---|
| 1 | `37da99e` | 2026-12-16 | Codex + Owner | Build Aetherbound offline Meridian Trial and capture automated booth checks |
| 2 | `8dc05fe` | 2026-12-16 | Codex + Owner | Evolve Meridian Trial with assisted flight, reactive encounters and offline V2 evidence |
| 3 | `46e5ea7` | 2026-12-16 | Codex + Owner | Build Ascension with world-space flight, pursuit, timed Nova and measured browser trials |
| 4 | `d393234` | 2026-12-16 | Codex + Owner | Build Divine Ascension with original jointed models, Tailwind, three flight routes and offline evidence |
| 5 | `ee1ee7d` | 2026-12-16 | Codex + Owner | Record 16 real-time rounds and 74 accelerated rounds separately |
| 6 | `0f51698` | 2026-12-16 | Codex + Owner | Create The Last Meridian with an animated bell gate, original adaptive score and playable restoration |
| 7 | `b6f9c2a` | 2026-12-17 | Codex + Owner | Checkpoint AETHERBOUND V6 before Blender production quality gate |
| 8 | `2ca35a6` | 2026-12-17 | Codex + Owner | Checkpoint local V6 Final with Blender masters, rigs, build and evidence |
| 9 | `19d9d78` | 2026-12-17 | Codex + Owner | Build Infernal Ascension with resampled flight, the Abyssal God and four-beat Starfire |
| 10 | `e01d626` | 2026-12-17 | Codex + Owner | Preserve V7 playable checkpoint and partial QA before War of Demon Gods |
| 11 | `a51b458` | 2026-12-17 | Codex + Owner | Refine V7 with crystal Starfire, folding Aegis and articulated celestial arsenal |
| 12 | `4fda8ff` | 2026-12-17 | **JetBrains Junie** (preserved) | Local preservation checkpoint of pre-existing Junie work and QA before Codex continuation |
| 13 | `4455db3` | 2026-12-17 | Codex + Owner | Refine the V7 opening and duel on top of the preserved Junie work, with offline playback evidence |
| 14 | `3fc202e` | 2026-12-17 | Codex (preserved) | Preserve uncommitted Codex closing documentation and gallery before Antigravity work |
| 15 | `fe79f85` | 2026-12-17 | Antigravity + Owner | Add supernatural atomic boss-defeat finale, stacked combat audio polish, and full verification |
| 16 | `d739bb7` | 2026-12-17 | Antigravity + Owner | Upgrade Linn and Vesper models in Blender 4.2 LTS with WebP GLBs, refine five spell VFX, and verify full build |
| 17 | `2c18581` | 2026-12-17 | Antigravity + Owner | Antigravity: instant opening pipeline, Blender 4.2 character/sanctum/VFX overhaul, and 43-move shader redesign |
| 18 | `0fb7b32` | 2026-12-18 | Antigravity + Owner | Antigravity Stage 4: remove laggy opening for instant direct menu and upgrade all 43 moves to nuclear-level 5-beat VFX |
| 19 | `82ca2d2` | 2026-12-18 | Codex (preserved) | Local preservation checkpoint of pre-existing Codex work on codex/menu-moves-wings-fix before Antigravity continuation |
| 20 | `90c0d71` | 2026-12-18 | Antigravity + Owner | Antigravity: finish Codex handoff with fast Start, sculpted basic attacks, staged transformations, and full evidence |
| 21 | `f2d6cbb` | 2026-12-18 | Antigravity + Owner | Antigravity: maximum visual fix for right-click dash, staged ultimate, eclipse domain, and menu lag |
| 22 | `847b04e` | 2026-12-19 | Antigravity + Owner *(Approved Visual/Audio Freeze)* | Antigravity: cut opening, redesign basic attacks, ultimates, evolutions, and Vesper demon voice |
| 23 | `d66c962` | 2026-12-19 | Antigravity | Antigravity: remove unused opening files, Blender autosaves, and unreferenced QA runs |
| 24 | `c28e95f` | 2026-12-19 | **JetBrains Junie** | Checkpoint offline combat cleanup and warmup investigation |
| 25 | `7414cc9` | 2026-12-19 | **JetBrains Junie** | Record urgent local checkpoint and handoff status |
| 26 | `0a488e3` | 2026-12-19 | Antigravity | Antigravity: fix occluded-tab warmup stall, parallelize queued shader warmup, verify 922dd8e2, and update competition package |
| 27 | `cb570bb` | 2026-12-19 | Antigravity + Owner | Add Apache-2.0 license, OFL 1.1 notices, English submission draft, and 16-category offline audit fixes (Antigravity) |
| 28 | `fdffb24` | 2026-12-19 | Antigravity | Add local publish preparation plan, Devpost draft, video storyboard, and approval gates (Antigravity) |
| 29 | `2416d26` | 2026-12-19 | Antigravity | Record verified local clean public export receipt in PUBLISH-PLAN.md (Antigravity) |
| 30 | `62ff7d9` | 2026-12-19 | Antigravity | Fix 5 Booth/a11y/touch micro-audit defects and add skeptical mock-judge scorecards (Antigravity) |
| 31 | `32e6c2c` | 2026-12-19 | Antigravity + Owner | Record verified export noreply identity and initial commit 4848347c (Antigravity) |

> **Full Verification Details:** See [AI-WORKFLOW-LOG.md](AI-WORKFLOW-LOG.md), [AI_SHOWCASE.md](AI_SHOWCASE.md), [SUBMISSION-DRAFT.md](SUBMISSION-DRAFT.md), and [.junie/guidelines.md](.junie/guidelines.md).
