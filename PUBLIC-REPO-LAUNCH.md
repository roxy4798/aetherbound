# AETHERBOUND — Public GitHub Repository Launch Package (Local Only)

> **STATUS: LOCAL PREPARATION PACKAGE ONLY — ZERO GITHUB ACCESS, ZERO REPO CREATED, ZERO REMOTE ADDED, ZERO PUSH, ZERO DEPLOY, ZERO RELEASE PUBLISHED, ZERO SUBMISSION.**
> Every external command in Section 6 is explicitly gated with **`[APPROVAL REQUIRED]`** and must NOT be run until owner grants separate approval.

---

## 1. Repository Name Recommendation (Under `roxy4798`)

| Candidate (`roxy4798/...`) | Judge Clarity & First Impression | Searchability & URL Cleanliness | Competition Fit & Collision Safety | Verdict |
|---|---|---|---|---|
| **`roxy4798/aetherbound`** | Crisp, memorable game brand; instant title recall; cleanest GitHub Pages URL (`https://roxy4798.github.io/aetherbound/`). | Best searchability and shortest URL for Devpost cards, slides, and video end-cards. | Zero collision with existing private repo `roxy4798/cloud9-event-mini-game` (keeps internal workspace safely private). Full subtitle (*Infernal Ascension*) appears in GitHub About and README H1. | **RECOMMENDED (#1)** |
| `roxy4798/aetherbound-infernal-ascension` | Full official subtitle directly in slug; very clear. | Longer URL (`https://roxy4798.github.io/aetherbound-infernal-ascension/`); slightly harder to type on booth displays or end cards. | Zero collision with private repo; strong #2 alternative if `roxy4798/aetherbound` is already taken. | Strong Alternative (#2) |
| `roxy4798/cloud9-event-mini-game` | Reads like a hackathon template folder rather than a finished original game. | Generic search term; collides with existing private repo history (`roxy4798/cloud9-event-mini-game`), risking accidental exposure of older private commits/emails. | Weakest brand identity for a championship game entry. | **NOT RECOMMENDED** (keep private) |

**Selected Recommendation:** **`roxy4798/aetherbound`** (fallback: `roxy4798/aetherbound-infernal-ascension`).

---

## 2. GitHub Repository Metadata, Social Preview & Judge-First Packaging

### About Description (154 chars — fits GitHub About box cleanly)
> `AETHERBOUND: Infernal Ascension — Zero-install, offline single-file 3D WebGL2 aerial boss duel for event booths (Cloud9 x JetBrains Hackathon, Category 3).`

### Website Field (GitHub About)
- Placeholder until Gate 4 deploy: `[PENDING_LIVE_DEMO_URL]`
- Target once GitHub Pages is approved and live: `https://roxy4798.github.io/aetherbound/`

### GitHub Topics / Tags (10 topics)
`webgl2`, `threejs`, `browser-game`, `offline-first`, `single-file-html`, `boss-rush`, `blender`, `jetbrains-junie`, `apache-2-0`, `cloud9-jetbrains-hackathon`

### Social Preview Image Spec (`1280×640`, Optional Upload in GitHub Settings → General → Social Preview)
- **Dimensions:** `1280×640` PNG/JPG (`2:1` aspect ratio, safe text margin `>= 64 px` on all edges).
- **Composition (using real verified local frames only):** Split or hero-overlay composition built from existing verified stills [menu.png](qa/antigravity-final-lifecycle-20261219/menu.png) (Linn vs. Vesper in the Meridian Sanctum) and [sequence.jpg](qa/atomic/sequence.jpg) (Atomic Finale climax), featuring the official `AETHERBOUND · Infernal Ascension` logotype and concise bottom caption: `Offline Single-File 3D Aerial Boss Duel · WebGL2 · Apache-2.0`.

### Truthful Metadata & Badges Policy
- **Allowed (100% verifiable locally):** Static factual metadata strip in `README.md` (`License: Apache-2.0` · `Single-File Offline HTML: 11.21 MB` · `Engine: Three.js 0.187.0 WebGL2` · `Fonts: SIL OFL 1.1` · `Category 3: Event Mini Game`).
- **Forbidden until real:** No fake CI status badges, no fake test-coverage badges, no "Live Demo" green badge before Pages is actually deployed, no fake download counters, and no unverified "AAA" / "bug-free" claims.

### License & `.junie/` Visibility on GitHub
- **Automatic `Apache-2.0` detection:** Root [LICENSE](LICENSE) contains exact official 202-line Apache License 2.0 text (`Copyright 2026 Raka Irsan Pratama`), paired with [NOTICE](NOTICE), `package.json` `"license": "Apache-2.0"`, and verbatim `SIL OFL 1.1` text in [fonts/LICENSES.txt](fonts/LICENSES.txt). GitHub Licensee will automatically display **`Apache-2.0 license`** in the repository sidebar.
- **`.junie/` evidence visibility:** [.junie/guidelines.md](.junie/guidelines.md) (`735` bytes, `0` secrets) is committed at root alongside JetBrains Junie's test harnesses (`qa/junie-warmup.cjs`, `qa/junie-lifecycle.cjs`, `qa/junie-start-ready.cjs`, `qa/junie-start-timing.cjs`), defect-reproduction receipts (`qa/junie-lifecycle-repro-20261219/`, `qa/junie-start-repro-20261219/`), and [LOCAL-COMMIT-LEDGER.md](LOCAL-COMMIT-LEDGER.md). WebStorm IDE usage is explicitly **not** claimed.

---

## 3. Redacted Commit Ledger Decision (`LOCAL-COMMIT-LEDGER.md`)

**Decision: INCLUDE [LOCAL-COMMIT-LEDGER.md](LOCAL-COMMIT-LEDGER.md) in the clean public export.**

| Dimension | Pros of Including | Cons / Caveats |
|---|---|---|
| **Best AI-Powered Workflow Story** | Gives judges immediate, scannable proof of all `31` local commits (`2026-12-16` to `2026-12-19`), exact JetBrains Junie checkpoints (`4fda8ff`, `c28e95f`, `7414cc9`), human visual/audio freeze gate (`847b04e`), and separate Owner / Junie / Codex / Antigravity / Muse (`None`) roles. | Ledger is a markdown record rather than native GitHub commit objects (mitigated by transparent explanation of why Option 2 avoided exposing personal Gmail and `>100 MiB` legacy `.mp4` blobs). |
| **Eligibility (`post-2026-11-17`)** | Documents concrete chronological engineering milestones in December 2026 cleanly without exposing personal email addresses or pushing `2.58 GiB` of legacy media. | Owner should still re-verify live Devpost rules regarding squashed public exports before pushing. |
| **Privacy & Security** | Contains zero emails, zero secrets, zero private paths, and zero session IDs (verified by `audit_public_export.cjs`). | None. |

---

## 4. GitHub Release `v1.0.0-submission` Draft (Ready to Paste After Approval)

- **Tag:** `v1.0.0-submission` (target: `main`)
- **Release Title:** `AETHERBOUND: Infernal Ascension — Competition Submission Build (v1.0.0-submission)`
- **Assets to Attach (2 files):**
  1. `AETHERBOUND.html` (`11,214,310` bytes / `10.69 MiB`)
  2. `SHA256SUMS.txt`

### Release Notes Draft

```markdown
## AETHERBOUND: Infernal Ascension — Offline Single-File WebGL2 Boss Duel

**Cloud9 × JetBrains Hackathon 2026 — Category 3: Event Mini Game Candidate**

### Instant Offline Play (Zero Install, Zero Server, Zero Login)
1. Download **`AETHERBOUND.html`** (`11,214,310` bytes) from the assets below.
2. Open it directly in **Google Chrome** or **Microsoft Edge** via `file://` (double-click or drag into a tab).
3. Press **F11** for fullscreen booth mode.
4. Optionally select **Sky Route** (`Dawn` / `Tempest` / `Solstice`), **Loadout** (`Vanguard` / `Tempest` / `Eclipse`), and **Controls** (`Booth 3-Btn` or `Standard`), then click **Take Flight** or press **Enter**.

### SHA-256 Verification
```text
6639a210a7b14387674f17774a279e8aa59fc4966ddafc37f09a9f7e16e921bf  AETHERBOUND.html
```
Full file checksums for source, license, and documentation files are attached in `SHA256SUMS.txt`.

### What Is Bundled Inside `AETHERBOUND.html`
- Three.js `0.187.0` (MIT) + 23 modular ES gameplay/shader/audio files.
- 4 Blender 4.2.9 LTS GLB packs (`linn.glb`, `vesper.glb`, `sanctum.glb`, `vfx_pack.glb` with 32 sculpted VFX/evolution meshes).
- 60 procedurally synthesized 24 kHz audio clips (including 10 Klatt/Rosenberg vocal-tract demon voices).
- 12 embedded SIL OFL 1.1 WOFF2 font subsets (`Cinzel`, `Cormorant Garamond`, `Manrope`, `Space Grotesk`) with embedded Apache-2.0, MIT, and verbatim SIL OFL 1.1 notices.

### Known Limitations & Honest Status
- **Cold Start:** On a fresh empty browser profile (RTX 4050 Laptop, ANGLE D3D11), first Start takes `4.19–5.37 s` (`clickToHud`) to compile combat shaders and shadow PSOs; warm Start takes `2.2–2.8 ms` (`10.7–13.1 ms` 2-rAF).
- **Weaker Hardware:** Non-RTX / integrated-GPU booth laptops remain UNVERIFIED until tested directly.
- **Human Evaluation:** Automated Chrome and Edge verification suites passed (`0` errors, `0` external requests); uncoached human playtesting, direct human audio listening, and physical display motion checks remain tracked in `COMPETITION-PACKAGE.md`.
- **Legacy Test Note:** Historical `qa/test.cjs:8` fails pre-existing (`got Defeat, expected Victory`, prior to Codex/Junie/Antigravity continuation) and is documented transparently in `QA.md`.

### License & Attribution
- Project code and original assets: **Apache License 2.0** (`Copyright 2026 Raka Irsan Pratama`, see `LICENSE` and `NOTICE`).
- Three.js `0.187.0`: **MIT License**; embedded fonts: **SIL OFL 1.1** (never sold standalone).
- Separate honest contributor attribution (Owner, JetBrains Junie, Codex, Antigravity, Muse = None) is recorded in `AI_SHOWCASE.md` and `LOCAL-COMMIT-LEDGER.md`.
```

---

## 5. GitHub Pages Judge Demo Plan (Inert Documentation Only — Zero Workflow File Created)

**Policy:** No `.github/workflows/` file exists in `C:\AETHERBOUND-public-export` to guarantee zero accidental auto-publishing. Only add the workflow (or enable Pages) after owner explicitly approves Gate 4.

### Recommended Deployment Path (Zero Duplicate `11 MB` Copy in Git)
Once owner approves Gate 4, choose one of two free zero-login methods:
- **Option P1 (GitHub Actions Pages — clean root URL `https://roxy4798.github.io/aetherbound/`):**
  In GitHub Settings → Pages → Source: **GitHub Actions**, then add the inert workflow below as `.github/workflows/pages.yml` on `main`:
  ```yaml
  # INERT DRAFT ONLY — DO NOT ADD TO REPO UNTIL OWNER APPROVES GATE 4
  name: Deploy Judge Demo to GitHub Pages
  on:
    workflow_dispatch:
  permissions:
    contents: read
    pages: write
    id-token: write
  concurrency:
    group: pages
    cancel-in-progress: true
  jobs:
    deploy:
      environment:
        name: github-pages
        url: ${{ steps.deployment.outputs.page_url }}
      runs-on: ubuntu-latest
      steps:
        - uses: actions/checkout@v4
        - run: |
            mkdir -p _site
            cp AETHERBOUND.html _site/index.html
            cp AETHERBOUND.html _site/AETHERBOUND.html
            cp SHA256SUMS.txt _site/SHA256SUMS.txt
        - uses: actions/upload-pages-artifact@v3
          with:
            path: _site
        - id: deployment
          uses: actions/deploy-pages@v4
  ```
  *(Note: `workflow_dispatch` only — manual trigger by owner, never auto-publishes on accidental push!)*
- **Option P2 (Zero Actions — Branch Root):**
  GitHub Settings → Pages → Source: **Deploy from a branch** → `main` / `/ (root)`. Judge demo URL is `https://roxy4798.github.io/aetherbound/AETHERBOUND.html` (no extra workflow needed).

### Incognito Chrome & Edge Verification Checklist (After Gate 4 Approval)
- [ ] Open live HTTPS URL in **Incognito Google Chrome** AND **InPrivate Microsoft Edge** (zero GitHub login).
- [ ] Confirm HTTP `200`, `0` console/page errors, `0` failed/third-party requests in DevTools Network tab (only the single HTML load).
- [ ] Verify live 3D Meridian Sanctum menu renders Linn and Vesper cleanly, all 3 selectors (`SKY ROUTE`, `LOADOUT`, `CONTROLS`) visibly work, and audio unlocks cleanly on user click.
- [ ] Measure honest cold first-load download (`10.69 MiB`) + cold Start (`~4.2–5.4 s` on RTX 4050) and warm restart (`< 100 ms`).
- [ ] Play through menu → combat → `Esc → Restart` (`HP 100 / score 0`) → `Esc → Title` (`0` leftovers) with zero errors.
- [ ] Confirm offline fallback: download `AETHERBOUND.html` from Release `v1.0.0-submission`, verify SHA-256 `6639a210a7b14387674f17774a279e8aa59fc4966ddafc37f09a9f7e16e921bf`, and open via `file://` offline.

---

## 6. Exact Approved Push & Launch Command Checklist (DO NOT RUN WITHOUT OWNER APPROVAL)

Every external step below is marked **`[APPROVAL REQUIRED]`**. Do NOT execute any step until owner explicitly approves that gate.

### Step A — Create Empty Public Repository `[APPROVAL REQUIRED — Gate 3]`
1. Sign in to GitHub as **`roxy4798`**.
2. Click **New repository**:
   - Owner: `roxy4798`
   - Repository name: `aetherbound` *(alternative: `aetherbound-infernal-ascension`)*
   - Visibility: **Public**
   - **Uncheck** *Add a README*, *Add .gitignore*, and *Choose a license* (all already included in `C:\AETHERBOUND-public-export`).
3. Keep existing `roxy4798/cloud9-event-mini-game` **Private**.

### Step B — Add Remote & Push `main` from Export Repo `[APPROVAL REQUIRED — Gate 3]`
Run strictly inside `C:\AETHERBOUND-public-export` (NEVER push `C:\AETHERBOUND`!):
```powershell
# [APPROVAL REQUIRED — DO NOT RUN UNTIL OWNER APPROVES GATE 3]
Set-Location C:\AETHERBOUND-public-export
git status --short
git log -1 --format="%H %an <%ae> %s"
git remote add origin https://github.com/roxy4798/<APPROVED_REPO_NAME>.git
git push -u origin main
```

### Step C — Verify Public Repo Rendering on GitHub `[APPROVAL REQUIRED — Gate 3]`
- [ ] Open `https://github.com/roxy4798/<APPROVED_REPO_NAME>` in an incognito browser.
- [ ] Confirm GitHub sidebar automatically displays **`Apache-2.0 license`**.
- [ ] Configure **About** description, website placeholder, and `10` topics from Section 2.
- [ ] Confirm `.junie/guidelines.md` is visible at root and `LOCAL-COMMIT-LEDGER.md` renders cleanly.
- [ ] Confirm `README.md` hero screenshots (`menu.png`, `compare-evoult.jpg`, `sequence.jpg`) render cleanly with `0` broken links.
- [ ] Confirm commit author shows **`Raka Irsan Pratama`** linked to `roxy4798` with **zero personal Gmail visible** in commit metadata.

### Step D — Create Tag & Release `v1.0.0-submission` `[APPROVAL REQUIRED — Gate 3]`
```powershell
# [APPROVAL REQUIRED — DO NOT RUN UNTIL OWNER APPROVES GATE 3]
Set-Location C:\AETHERBOUND-public-export
git tag -a v1.0.0-submission -m "AETHERBOUND: Infernal Ascension — Competition Submission Build"
git push origin v1.0.0-submission
```
- In GitHub Releases → **Draft a new release** → select tag `v1.0.0-submission`, paste Section 4 Release Notes, upload `AETHERBOUND.html` (`11,214,310` bytes) and `SHA256SUMS.txt`, and publish.

### Step E — Enable GitHub Pages Judge Demo `[APPROVAL REQUIRED — Gate 4]`
- Follow Section 5 (Option P1 manual `workflow_dispatch` Pages workflow OR Option P2 `main` root branch Pages) and complete the Incognito Chrome + Edge checklist above.

### Step F — Record/Upload `<3 min` Video & Submit Devpost `[APPROVAL REQUIRED — Gates 5 & 6]`
- Complete human playtest & audio review (Gate 2), lift no-recording hold and upload `<3 min` public YouTube video (Gate 5), replace all `[PENDING_*]` URLs in `README.md` and `PUBLISH-PLAN.md` Devpost draft, re-verify live Devpost rules, and submit (Gate 6 — internal ready target **`11 Jan 2027`**, official deadline **`13 Jan 2027 02:00 WIB`**).
