# AETHERBOUND · Infernal Ascension

## V7 · Cut Opening, Evolution, Ultimate, Basic Attack & Demon Voice oleh Antigravity · 18 Desember 2026 (`antigravity/evolution-ultimate-fix`)

Pada cabang lokal `antigravity/evolution-ultimate-fix` (HTML kanonis final `11.204.398` byte, `-61 KB` lebih ramping dari `11.265.562` byte meski menambah 8 mesh Blender & 3 cue suara iblis baru; SHA-256 deterministik `cc6a90c37453dc8a0234c6e0bdadf8b326b810f7a6cb6da033b02f5f68f7ad8e`), Antigravity memahat ulang dan menambah 12 mesh Blender 4.2.9 LTS, mengganti total suara iblis Vesper lewat DSP Klatt/Rosenberg, serta menyingkirkan seluruh aset adegan pembukaan ganda `haven`:

- **Paket 32 Mesh Jurus & Evolusi 3D (`blender/build_vfx_meshes.py` → `blender/vfx_pack_master.blend` → `models/vfx_pack.glb`, `712.616` byte, `11.762` tris):** Memahat ulang **4 mesh serangan dasar** dan menambah **8 mesh evolusi & ultimate baru** di Blender 4.2.9 LTS portable (`tools/blender/blender.exe`, GPL-3.0, lokal gratis; bukti studio 12 mesh di [blender-12-studio.jpg](qa/wings/evoult/blender-12-studio.jpg)):
  - **4 Mesh Serangan Dasar Dipahat Ulang (`src/crystal.js`):** `VFX_StarBlade1` (sabit sabit-tipis berlapis gelombang energi), `VFX_StarBlade2` (bilah sabit ganda bersilang berlapis), `VFX_StarHalberd3` (lembing katedral ramping berujung jarum), dan `VFX_Heavenbreaker4` (pedang-lembing agung katedral ramping tanpa sayap kotak primitif).
  - **3 Mesh Evolusi Linn `SERAPHIM SOVEREIGN` (`src/actors.js`):** `VFX_SeraphCrown` (diadem malaikat bertingkat tertambat di `L.Head`), `VFX_SeraphPauldrons` (pelindung bahu sayap melengkung tertambat di `L.Chest`), dan `VFX_SovereignSpear` (tombak agung surgawi tertambat di `L.Hand_R`).
  - **5 Mesh Evolusi & Ultimate Vesper `ABYSSAL ARCHFIEND` (`src/actors.js`, `src/inferno.js`):** `VFX_DemonCrown` (mahkota tanduk abisal tertambat di `B.Skull`), `VFX_DemonMantle` (pelindung duri katedral obsidian-magma tertambat di `B.Mantle`), `VFX_DemonTalon` (sabit cakar naga melengkung tertambat di `B.Talon_L/R`), `VFX_AbyssPortal` (gerbang portal abisal raksasa bergerigi), dan `VFX_HellfireClaw` (cakar iblis 5-jari raksasa yang menerobos keluar dari portal saat `Apocalypse`/`Cataclysm`).
- **Bank Audio DSP Lokal 60 Sumber 24 kHz (`audio/render.py` → `audio/bank.json`, `6.550.476` byte):** Menulis ulang 7 suara Vesper lama (`gullet`, `cry`, `hollow`, `answer`, `bellows`, `roar`, `infernum`) dan menambah 3 cue baru (`vesperHurt`, `vesperUltCharge`, `vesperDefeat`) menggunakan sintesis traktus vokal Klatt Hybrid Cascade+Parallel + pulsa glotal Rosenberg + sub-harmonik pita palsu `f0/2` + konvolusi IR katedral gelap (`scipy.signal.fftconvolve`), serta mengganti tanda harpa `lyre` menjadi terompet perang rendah `horn` (`-12 st`) di bawah raungan iblis (`src/sound.js`). Zero sampel pihak ketiga, zero biaya, `0` kliping ([vesper-voice-metrics.json](qa/wings/evoult/vesper-voice-metrics.json)).
- **Penghapusan aset pembukaan & latar menu arena langsung (`art/sanctuary-entry.webp`, `79.784` byte; `build.cjs`, `src/threshold.js`, `src/page.html`):** Mengganti latar pembukaan lama (lengkungan batu + alang-alang) dengan tangkapan langsung adegan arena 3D terpadu Linn vs Vesper (`-100 KB`), melepas `art/sanctuary.cjs` dari `build.cjs` (berkas arsip tetap dipertahankan di disk), menghapus seluruh scene pembukaan ganda `haven`, serta menurunkan `grass` sinkron dari `1.350 → 420` helai.
- **Linn (`models/linn.glb`) & Vesper (`models/vesper.glb`) tetap utuh:** Aturan sayap asli tunggal Linn (`5/5` mesh skinned berbobot `pinion`, 0 sayap duplikat) dipertahankan penuh di `src/actors.js`; Linn tetap 100% celestial/non-iblis saat evolusi `SERAPHIM SOVEREIGN`.
- **Audit lisensi & provenance:** Prinsip diadaptasi secara read-only dari `guestdaniel/tdklatt` (MIT), `iamtechartist/spell-vfx-pack` (MIT), `neungkl/fire-simulation` (MIT), `pmndrs/postprocessing` (Zlib), `achrefelouafi` (MIT), `pmndrs/meshline` (MIT), `majidmanzarpour/threejs-game-skills` (MIT), `MengTo/Skills` (MIT), dan `MasatoMakino/threejs-shader-materials` (MIT). **`0` kode LYGIA** di seluruh repositori. Zero aset komersial baru, zero biaya.

## V7 · Maximum Visual Fix oleh Antigravity · 18 Desember 2026 (`antigravity/maximum-visual-fix`)

Pada cabang lokal `antigravity/maximum-visual-fix` (HTML final `11.265.562` byte, SHA-256 `9ef67a25f5285b88458d690550b8f4feb9d2661a5c6936610f1e13953a293a37`), Antigravity menambahkan 4 mesh VFX hero baru di Blender 4.2.9 LTS portable dan melepas 5 batch potongan plastik `relief.js` dari bundle produksi:

- **Paket 24 Mesh Jurus 3D (`blender/build_vfx_meshes.py` → `blender/vfx_pack_master.blend` → `models/vfx_pack.glb`, `603.340` byte, `9.950` tris):** Menambahkan **4 mesh VFX berpahat baru** melengkapi 20 mesh sebelumnya ([studio 4 mesh baru](qa/wings/maxvfx/new-4-meshes-studio.jpg)):
  1. `VFX_PhaseCone` (Klik Kanan `Phantom Dash` & `Solar Judgement` — selubung Mach hipersonik beralur 8-rusuk dengan sirip sayap menyapu ke belakang).
  2. `VFX_WarpRift` (Klik Kanan `Phantom Dash` — portal retakan ruang keberangkatan dengan 16 taring kristal spiral).
  3. `VFX_JudgementGate` (Ultimate `Solar Judgement` — gerbang katedral akselerator surya 3-tingkat dengan 12 menara pemfokus).
  4. `VFX_AstralCrescent` (`Astral Blade` / `Phantom Execution` / `Divine Counter` — sabit ganda berbevel dengan kedua ujung meruncing jarum).
- **Penghapusan potongan plastik `relief.js` (`art/carvings.cjs` dilepas dari `build.cjs`, berkas sumber dipertahankan di disk):** Menghentikan rendering 5 batch potongan plastik opak (`Aureole`, `Petal`, `Talon`, `Fault`, `Spire`) yang sebelumnya menumpuk pada Dash, Nova, Frost, Void, dan Ultimate, sambil mempertahankan API `relief.stats()` dan lampu dinamis.
- **Linn (`models/linn.glb`) & Vesper (`models/vesper.glb`) tetap utuh:** Aturan sayap asli tunggal Linn (`5/5` mesh skinned berbobot `pinion`, 0 duplikat) dipertahankan penuh di `src/actors.js` dengan tambahan pose tukik elang aerodinamis saat Dash tanpa meregangkan bulu.
- **Shader & audit lisensi:** Prinsip GLSL diadaptasi secara read-only dari `pmndrs/postprocessing` (Zlib), `achrefelouafi/LinearAbiltyCastingThreeJS` / `SamuraiThirdPersonTemplateThreeJS` (MIT), `pmndrs/meshline` (MIT), `majidmanzarpour/threejs-game-skills` (MIT), `MengTo/Skills` (MIT), dan `MasatoMakino/threejs-shader-materials` (MIT). **`0` kode LYGIA** di seluruh repositori. Zero aset komersial baru, zero biaya.

## V7 · Kelanjutan Handoff Codex oleh Antigravity · 18 Desember 2026

Pada cabang lokal `antigravity/codex-handoff-finish` (di atas checkpoint pelestarian Codex `82ca2d21` / tag `codex-handoff-20261218`; HTML final `11.220.803` byte, SHA-256 `1e1112b6caf3b5a052bc4155dcd0eb1174aa5bd93cf286eeacefb50b98f04492`), Antigravity menambahkan aset Blender 4.2.9 LTS orisinal dan merampingkan pengemasan menu tanpa mengubah identitas model karakter utama:

- **Linn (`models/linn.glb`) & Vesper (`models/vesper.glb`) tetap utuh:** SHA-256 `models/linn.glb` (`cbfe61afc8...`) dan 5 mesh sayap berbobot `pinion` dari revisi Codex dipertahankan sepenuhnya (`0` sayap duplikat); `src/actors.js` memperluas kurva bentangan Ultimate dan lengkung perisai emas Defense serta menambahkan kilau armor emas halus (`LM`) dan lonjakan emisi lava Vesper Fase 2/3 (`VM`).
- **Paket 20 Mesh Jurus 3D (`blender/build_vfx_meshes.py` → `blender/vfx_pack_master.blend` → `models/vfx_pack.glb`, `459.468` byte, `6.638` tris):** Menambahkan **6 mesh VFX berpahat baru** di Blender 4.2.9 LTS portable (`tools/blender/blender.exe`, GPL-3.0, lokal gratis) melengkapi 14 mesh sebelumnya ([studio 6 mesh baru](qa/wings/handoff/new-blender-vfx-studio.jpg)):
  1. `VFX_StarBlade1` (Stage 1 `REND` — bilah sabit celestial berbevel dengan lunas tempa).
  2. `VFX_StarBlade2` (Stage 2 `CROSSFIRE` — sabit seraph berkait ganda asimetris).
  3. `VFX_StarHalberd3` (Stage 3 `RUPTURE` — tombak trisula Gotik-celestial 3 cabang + kerah heksagonal).
  4. `VFX_Heavenbreaker4` (Stage 4 `HEAVENBREAKER` — tombak agung surya bersayap katedral + kerah halo punggung).
  5. `VFX_AscensionCocoon` (Transformasi Ketukan 2 — kepompong armillary 3D berputar dengan 8 kelopak kristal & 3 cincin giro).
  6. `VFX_SovereignHalo` (Transformasi Ketukan 4 — halo astrolabe Gotik-celestial 16 menara 3D).
- **Optimasi pengemasan latar & model (`art/sanctuary-entry.webp`, `build.cjs`, `src/page.html`):** Mengonversi `art/sanctuary-entry.jpg` (`342 KB`) ke `art/sanctuary-entry.webp` (`179 KB`) dan melepas `art/sanctuary-idle.webm` (`1,91 MB` → `-2,54 MB` base64; berkas asli tidak dihapus dari disk) dari bundle produksi, diganti gerak napas CSS GPU `@keyframes gateBreath`; mengganti double-base64 JSON `pack-models` ke framing biner `length-prefixed` sehingga ukuran total HTML turun `-2,96 MB` (`14,18 → 11,22 MB`).
- **Shader & audit lisensi:** `src/crystal.js`, `src/plasma.js`, dan `src/nuclear.js` memakai GLSL orisinal terinspirasi prinsip MIT read-only (`majidmanzarpour/threejs-game-skills`, `MengTo/Skills`, `MasatoMakino/threejs-shader-materials`); **`0` kode LYGIA** di seluruh repositori. Tidak ada impor aset komersial, pustaka baru, atau biaya tambahan.

## V7 · revisi Codex 18 Desember 2026

- `models/linn.glb` tetap identik dengan titik awal. SHA-256 `cbfe61afc817f47b0ad9da4b277302a1ace3da3aec7739fbf0b7cd05f404dd93`. Shader di `src/actors.js` memakai pengaruh tulang `Wing_L` dan `Wing_R` pada geometri itu, termasuk ketika membuat peta bayangan. Warna emas dan sapuan energi mengikuti posisi bulu.
- `blender/flight_carvings.py` membentuk lima relief mantra di Blender 4.2.9 LTS. Sumber yang dapat disunting ada di `blender/flight_carvings.blend`. Data `art/flight_carvings.json` dikemas oleh `art/carvings.cjs` untuk lima kelompok instance di `src/relief.js`. Semua dibuat secara lokal. Perintah regenerasi tersedia di [laporan](qa/wings/REPORT.md).
- `art/menu-pass.cjs` merekam panggung WebGL gim yang sama pada 30 gambar per detik. `art/sanctuary-entry.json` menyimpan sidik jari HTML kerja saat pengambilan gambar. `art/sanctuary-entry.jpg` (341.995 byte) dan `art/sanctuary-idle.webm` (1.906.448 byte, 96 gambar, tanpa suara) tertanam dalam HTML sehingga layar menu bisa dipakai selama persiapan WebGL.
- Suara tambahan menggunakan kembali bank milik proyek. Model, musik dan audio terdahulu tetap mengikuti catatan asal masing-masing. Tidak ada musik pihak ketiga baru atau impor gambar referensi V8.
- Alat lokal mencakup Three.js (MIT), Playwright Core (Apache-2.0), Blender (GPL), serta FFmpeg dengan libx264 untuk salinan tinjauan. Berkas program eksternal tidak dikemas untuk pemain. Chrome dan Edge yang tersedia di mesin dipakai sebagai sasaran kompatibilitas. Tidak ada biaya baru.

## Pembaruan Aset Antigravity · 17 Desember 2026 (Tahap 4 · 14 Mesh VFX Blender 4.2.9 LTS, Mesin `src/nuclear.js` & Penghapusan Seed Opening)

Pada cabang lokal `antigravity/atomic-finale-polish` (HTML `11.148.633` byte, SHA-256 `88712d21fca9e9492dff811a992ca06f657c68104b75c415f3769d537c41baa3`), Antigravity memperluas paket VFX Blender dan menghapus aset pembukaan lama dari bundle produksi:

- **Paket 14 Mesh Jurus 3D (`blender/build_vfx_meshes.py` → `blender/vfx_pack_master.blend` → `models/vfx_pack.glb`, `266.104` byte, `3.742` tris):** Menambahkan 4 centerpiece monumental baru di Blender 4.2.9 LTS portable (`tools/blender/blender.exe`, GPL-3.0) melengkapi 10 mesh Tahap 3: `VFX_GlacierCathedral` (mahkota katedral es 9 menara), `VFX_HellfireCrown` (kaldera 10 taring obsidian vulkanik), `VFX_DimensionalRift` (bingkai retakan ruang 3D), dan `VFX_SeraphSpire` (lambang tombak bintang seraphic bersayap tiga). Bukti studio: [kit 17 aset Blender](qa/polish/redesign/blender-kits-studio.jpg).
- **Mesin Shader 5-Ketukan & Optik (`src/nuclear.js`, `src/post.js`, `src/sound.js`):** 5 program GLSL NaN-safe terbagi (`nuc-vol-plume`, `nuc-shock-dome`, `nuc-blast-disc`, `nuc-vol-col`, `nuc-blender-crown`) dengan 6 palet elemen gelap-ke-pijar, pemudaran jarak kamera ketat, distorsi lensa shockwave radial kromatik (`src/post.js`), serta penguatan sub-bass terkontrol untuk serangan kombo & ultimate di `src/sound.js` (memakai bank lokal 57 sampel 24 kHz `audio/bank.json`).
- **Aset pembukaan dinonaktifkan dari bundle (`build.cjs`):** `art/opening-seed.webp`, `src/opening.js`, dan `src/opening-timeline.js` tidak lagi di-bundle ke `AETHERBOUND.html` (tetap disimpan di disk sebagai arsip tanpa penghapusan destruktif) karena game kini langsung masuk ke Menu Utama (`#veil`).

## Pembaruan Aset Antigravity · 17 Desember 2026 (Tahap 3 · 4 Master Blender 4.2.9 LTS & Instant Opening Seed)

Pada cabang lokal `antigravity/atomic-finale-polish` (HTML `11.232.173` byte, SHA-256 `b64b666ccaaba71c835b0859da6da9b3276d86197d6d8da1928b799de7414f19`), Antigravity memperbarui dan menambahkan 4 master aset orisinal melalui Blender 4.2.9 LTS portable (`tools/blender/blender.exe`, GPL-3.0, build hash `a10f621e649a`) secara lokal dan bebas biaya tanpa impor aset pihak ketiga atau layanan berbayar:

- **Linn (`blender/build_linn.py` + `blender/texgen.py` → `blender/linn_master.blend` → `models/linn.glb`, `3.991.508` byte, WebP quality 92, 23 tulang tetap, `82.984` tris):** Lengan sayap lengkung-S emas menjulang di atas bahu, 12 bulu sabit archangel + 8 bulu penutup + harness sayap emas punggung, jubah perang merah-emas terbelah berkibar dengan lis emas 3D + pita safir luar, rambut terbelah mengalir dinamis, dan Astrolabe Halberd-Catalyst.
- **Vesper (`blender/build_vesper.py` → `blender/vesper_master.blend` → `models/vesper.glb`, `2.181.612` byte, WebP quality 92, 24 tulang & 8 material tetap, `53.996` tris):** Tanduk obsidian vulkanik dua tingkat kolosal, 6 sirip mahkota katedral obsidian di belakang tengkorak, menara bahu katedral bertingkat, taji cakar obsidian pada siku sayap, dan duri punggung pada kedua ekor.
- **Arsitektur Sanctum (`blender/build_sanctum.py` → `blender/sanctum_master.blend` → `models/sanctum.glb`, `169.228` byte, `1.986` tris, PBR WebP normal/roughness):** 3 aset arsitektur Gothic-celestial orisinal (`Sanctum_Pillar`, `Sanctum_Arch`, `Sanctum_Monolith`) yang di-instance ke arena tempur (`src/world.js`, `src/valley.js`, `src/ascent.js`) dan koridor pembukaan (`src/threshold.js`).
- **Paket 10 Mesh Jurus 3D (`blender/build_vfx_meshes.py` → `blender/vfx_pack_master.blend` → `models/vfx_pack.glb`, `201.256` byte, `2.866` tris):** `VFX_StarfireSpear`, `VFX_FrostCluster`, `VFX_AstralGreatsword`, `VFX_SlashWave`, `VFX_SolarCrown`, `VFX_SeraphFeather`, `VFX_DemonClawSlash`, `VFX_AbyssSpear`, `VFX_MeteorBoulder`, dan `VFX_ObsidianBastion`.
- **Seed pembukaan 3D (`art/opening-seed.webp`, `84.426` byte):** Dirender dari bingkai pertama adegan WebGL 3D Sanctum + Linn + Vesper baru (tanpa HUD) untuk menggerakkan kanvas prelude animasi langsung `#prelude-gl` pada `56–144 ms`, menggantikan poster statis lama `art/opening-poster.jpg` (`442 KB`).
- **Audio DSP lokal (`audio/render.py` → `audio/bank.json`):** Bank PCM mono 24 kHz 57 sumber termasuk 4 lapisan detonasi Atomic Finale, dikemas terpisah pada `#pack-audio` dan didekode asinkron tanpa memblokir pembukaan.
- **Shader GLSL 3D FBM (`src/atomic.js`, `src/vfx.js`, `src/arsenal.js`, `src/inferno.js`, `src/crystal.js`, `src/main.js`):** Shader obsidian-magma vulkanik, napas hellfire volumetrik, pusaran gravitasi/letusan volumetrik, kristal Beer-Lambert, sabit astral 3D, matahari plasma mendidih, awan badai petir FBM, sinar `Solar Judgement` FBM, dinding gelombang vulkanik, dan finale ledakan nuklir supernatural.

## Kelanjutan V7 · 17 Desember 2026

Codex membuat geometri reruntuhan di `art/sanctuary.cjs`, pencahayaan panggung di `src/threshold.js` dan huruf vektor di `src/page.html`. Model GLB serta bank 53 sampel lokal tetap berasal dari proyek. Tidak ada impor aset baru. `art/opening-poster.jpg` adalah bingkai adegan WebGL milik proyek dengan antarmuka disembunyikan. [Metadata](art/opening-poster.json) menyimpan hash HTML bengkel pada saat penangkapan dan hash gambar. HTML produksi memuat JPEG tersebut sehingga hash keduanya berbeda.

Untuk meninjau alternatif gambar, jalankan `$env:AETHER_WORKSHOP='1'`, `node build.cjs`, lalu `Remove-Item Env:AETHER_WORKSHOP` dalam PowerShell. Jalankan `node art/opening-poster.cjs alternatif` dengan nama baru. Skrip yang diteruskan dari Junie melindungi gambar yang sudah ada. `node build.cjs` dalam lingkungan biasa memakai gambar tersimpan. [Dua](qa/polish/take1/study1.jpg) [studi](qa/polish/take2/study2.jpg) tersimpan untuk perbandingan.

## Sumber orisinal

Semua sumber produksi ada di proyek. V6 Final disimpan di tag `v6-final`. [Daftar V6](v6-final/ASSETS.md) mencatat asal fondasi tersebut.

| Bagian | Berkas yang dapat diedit | Hasil |
|---|---|---|
| Linn | [Skrip](blender/build_linn.py) · [Master](blender/linn_master.blend) | [GLB](models/linn.glb) dengan 23 tulang. Perubahan pada mata, alis, pangkal hidung, mahkota, tanda emas, bahu dan hiasan sayap. |
| Vesper | [Skrip](blender/build_vesper.py) · [Master](blender/vesper_master.blend) | [GLB](models/vesper.glb) dengan 24 tulang dan delapan material. Geometri baru dengan dua ekor, enam mata, rahang, sayap berjari dan lapisan rusuk. |
| Material | [Generator](blender/texgen.py) serta fungsi field di skrip Vesper | Blender mengemas PNG asli dalam master dan GLB. Ekspor ulang menulis salinan kerja ke blender/_tex. Vesper memakai warna, normal, kekasaran dan emisi dari medan retakan. |
| Gerakan | [Pose](src/actors.js) · [Penerbangan](src/flight.js) · [Kamera](src/ascent.js) | Tulang berpose dari status simulasi. Bobot sayap Vesper dibaurkan pada sendi membran. Pelat keras dan sebagian besar bagian Linn memakai satu pengaruh per bagian. Reaksi kain berbasis pose dan kecepatan. GLB berisi rig dalam pose istirahat. |
| Starfire | [Koreografi](src/actors.js) · [Kristal](src/crystal.js) · [Efek](src/plasma.js) · [Tabrakan](src/sim.js) | Geometri prosedural untuk tombak berfaset, gagang emas, pecahan berputar dan jejak energi. Kurva pose menghubungkan keempat serangan. Gerak pecahan dihitung saat render. Kontak mengikuti titik tumbukan proyektil. |
| Dunia dan jurus | [Dunia](src/world.js) · [Gerbang](src/threshold.js) · [Efek dan sayap pelindung](src/vfx.js) · [Bentuk jurus](src/arsenal.js) · [Instancing](src/inferno.js) · [Komposit](src/post.js) | Geometri, shader dan tekstur prosedural lokal. Bilah, kristal, lambang matahari dan pelindung dibuat langsung dalam Three.js. Aset karakter memakai Blender. Efek benturan, aksen meteor, percikan dan batu tidak membutuhkan layanan eksternal. |
| Audio | [Generator DSP](audio/render.py) · [Mixer](src/sound.js) | Bank PCM mono 24 kHz berisi 53 suara. Empat motif serangan yang dipadukan dengan bunyi kristal, suara napas, geraman, raungan, kepakan dan akor baru. Komposisi stereo adaptif memakai Web Audio. |

## Perangkat dan lisensi

- Three.js 0.187.0 dan modul pendukung dari paket lokal terkunci memakai MIT. Build menyertakan lisensinya. Font lokal Cinzel, Manrope, Space Grotesk dan Cormorant Garamond disertai [pemberitahuan SIL OFL](fonts/LICENSES.txt).
- Blender 4.2.9 LTS portable dan eksportir glTF bawaannya hanya untuk produksi. Biner Blender tetap lokal di tools dan dikecualikan dari Git. Node.js 24 mengemas rilis. NumPy dan SciPy digunakan saat regenerasi audio.
- Playwright Core 1.66.0 mengendalikan browser pengujian. FFmpeg lokal mengemas hasil rekaman dan mengukur audio. Kedua alat tidak dijalankan oleh pemain. Dependensi JavaScript tetap sesuai [lockfile](package-lock.json).
- Tidak ada layanan pembuatan model, musik komersial, karakter waralaba, kode jarak jauh baru atau biaya per sesi. Tidak ada permintaan jaringan yang dibutuhkan saat memainkan rilis.

## Atribusi kerja

Pemilik menetapkan brief, kriteria lomba dan laporan masalah gerakan. Codex membuat perubahan V7 pada proyek lokal V6 Final, termasuk geometri, material, animasi, audio, aturan, alat ukur dan pengujian. Belum ada kontribusi Junie, pengiriman ke Muse atau publikasi.
