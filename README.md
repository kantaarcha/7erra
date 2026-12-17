# 7erra — Patch 1.1 (Africa Update)

> Global **3D Globe & Flat World Atlas** Memory Studio covering all **195 UN Sovereign Nations & Capitals** (**193 Member States + 2 Observer States: Vatican City & Palestine**) and **36 Playable Deep-Dive Countries** (8 ASEAN · 6 East/South/West Asia · 7 Europe · **8 Africa** · 6 Americas · 1 Oceania).

## Release History (Patch 0.0 – 1.1)

### Patch 1.1 — Africa Update
- **Complete 195 Nations Worldwide (193 + 2):** Upgraded the global atlas from 177 territories to the exact **195 sovereign countries** (all 193 UN Member States plus **Vatican City** and **Palestine**), adding 28 sovereign island & European microstates (`AND`, `MCO`, `SMR`, `LIE`, `MLT`, `VAT`, `BHR`, `MDV`, `COM`, `CPV`, `MUS`, `STP`, `SYC`, Caribbean & Pacific nations) with full Thai/English names, capitals, and clickable microstate target pads on both 3D Globe and Flat Atlas.
- **8 Iconic African Countries Added (`Africa (8)` Zone Tab):** Added complete bilingual Admin-1 divisions, regional highlights, Locate, Recall, and Capitals quiz modes for **Egypt** (27 Governorates), **South Africa** (9 Provinces), **Nigeria** (37 States/FCT), **Algeria** (48 Provinces), **Ethiopia** (11 Regions/Cities), **Tanzania** (30 Regions), **Senegal** (14 Regions), and **Zambia** (10 Provinces).
- **4 Additional World Countries:** Expanded Asia, Europe, and South America with **South Korea** (17 Cities/Provinces), **Saudi Arabia** (13 Regions), **Poland** (16 Voivodeships), and **Chile** (16 Regions) — bringing total playable countries to **36**.
- **Enclave Elevation & Microstate Visibility:** Raised enclaves/microstates (`VAT`, `SMR`, `MCO`, `LSO`, `SWZ`, `PSX`, `GMB`, `LUX`, `SGP`, etc.) cleanly above surrounding territories so they never bury or Z-fight.

### Patch 1.0.5
- **Balanced 3D Map & Globe Lighting:** Replaced unbalanced directional lighting with a warm-cool 3-point + Hemisphere lighting rig so all continents remain clearly illuminated on the 3D Globe and flat 3D maps.
- **Full-Resolution Borders (No Mangling):** Removed destructive border vertex simplification (`1.8°` / `0.45` dropping) so coastlines, islands, and enclaves remain sharp even when zoomed out.
- **Zero Zoom-Out Glitch / Color Tearing / Z-Fighting:** Removed tiled procedural Moiré striping, added dynamic camera `near/far` depth precision, lifted highlight/district/subdistrict overlay meshes, and recessed neighbor country silhouettes.
- **Official 7erra Logo Favicon:** Embedded crisp 64×64 official `logo.png` directly as inline PNG data URI favicon and Apple touch icon in `index.html`.
- **Centered Dropdowns Everywhere:** Added `.terra-select-wrap` / `.terra-select` with `appearance: none`, symmetric horizontal padding, centered labels, and internal chevron indicators so zero dropdowns ever push past container edges.

### Patch 1.0
- **Decluttered Home & Zone Navigation:** Removed background floating pins and heavy blur orbs; reorganized Home launch options into Hero Globes/Atlas + Zone tabs (`ASEAN`, `Asia`, `Europe`, `Americas`, `Oceania`, `TH/LA Drill-Down`) with one-click Map or Capitals launches.
- **3D Globe ↔ Flat World Map Toggle:** Switch seamlessly between a spherical curved **3D Globe** (Natural Earth 50m coastlines & dynamic vertex-colored countries) and a **Flat 3D World Atlas**.
- **11 New Playable Countries (24 Total):** Added **Cambodia** (24), **Vietnam** (63), **Malaysia** (16), **Indonesia** (33), **Philippines** (17 regions), **Taiwan** (21), **India** (36), **Germany** (16), **Italy** (20), **Mexico** (32), and **Argentina** (24).
- **Capitals Quiz Everywhere & World Quiz Mode:** Added **Locate** and **Recall** quizzes inside **World Mode** (`177 Countries` + `177 World Capitals`) filtered by continent zones, plus Admin-1 Capitals quiz mode across all 24 playable countries.
- **Anti-Lag & Border LOD Overhaul:** Implemented dynamic per-country chunk lazy loading (`import()`), R3F `frameloop="demand"`, batched merged Admin-1 geometry, procedural cartographic micro-texture, dual-LOD zoomed-out borders, and GPU-friendly surfaces.

### Patch 0.9
- **6 New Playable Nations:** Added full bilingual TH/EN coverage across **United Kingdom** (12 Regions/Nations), **France** (13 Metropolitan Regions), **Spain** (19 Autonomous Communities & Cities), **Russia** (83 Undisputed Federal Subjects with Eurasia Chukotka unwrapping), **Canada** (13 Provinces & Territories), and **Australia** (8 States & Mainland Territories).
- **Unified Emerald World Map Highlights:** Colored all 13 playable countries on the 3D World Map in a cohesive single emerald-green palette so playable territories clearly stand out from the 164 Coming Soon nations.

### Patch 0.8
- **Unified Global 3D World Map Layout:** Placed all countries across Earth in real geographic coordinates (including Alaska & Hawaii in true global positions), with subtle ocean graticule lines and clickable 3D country switching across all 7 playable nations.
- **China (33 Provincial Divisions) & Brazil (27 States / Federal District):** Added full bilingual TH/EN coverage for **China** (22 Provinces, 4 Municipalities, 5 Autonomous Regions, and 2 SARs across 6 regions) and **Brazil** (26 States + Distrito Federal across 5 IBGE regions), complete with Explore, Locate, Recall quizzes, and progress tracking.
- **Worldwide "Coming Soon" Countries (170 Nations):** Rendered all 170 remaining sovereign countries across the globe in a single batched WebGL atlas layer with exact triangle picking — hovering or clicking any unreleased country displays its Thai & English name with a **เร็ว ๆ นี้ / Coming Soon** badge.

### Patch 0.7
- **Bordering Myanmar Coverage (14 States & Regions):** Added basic Level-1 coverage for **Myanmar** (**7 States & 7 Regions**, 4 geographical regions, Thai/English names & highlights) flush along Thailand’s western border with clickable on-map switching across **Thailand ↔ Laos ↔ Myanmar**.
- **Redesigned 7erra Geometric 3D Beacons:** Replaced the generic round lollipop pins in **US State Capitals** mode with rotating faceted **Octahedron crystal beacons** ringed by hexagonal equator halos and hexagonal ground target collars styled in **7erra**’s Forge Orange (`#F97316`), Teal (`#14B8A6`), and Emerald (`#10B981`) palette.

### Patch 0.6
- **Tactile UI & Quiz Audio Feedback:** Added subtle Web Audio API click, selection, success, and error sound effects across buttons, 3D map interactions, and quizzes (toggleable in Settings).
- **Clean Pinless General Maps:** Removed city marker dots and tag clutter across **Thailand**, **Laos**, **Japan**, and general **US 50 States** views so the 3D maps stay uncluttered.
- **US 50 State Capitals Quiz Mode:** Added a dedicated `เมืองหลวง 50 รัฐ` (`50 Capitals`) scope for the United States — gold capital pins render strictly in this mode across all 50 states, supporting both **Locate** and **Recall** typing (e.g., `sacramento, california` or `แซคราเมนโต`).

### Patch 0.5
- **United States (50 States) & Japan (47 Prefectures):** Added interactive 3D maps for the **USA** (all 50 states incl. Alaska / Hawaii insets, 4 regions, Thai & English names & mottos) and **Japan** (all 47 prefectures across 8 regions, Thai & English names & mottos), accessible directly from Home launch cards and the quick TopBar switcher.
- **Major Cities 3D Pin Layer (TH / LA / US / JP):** Added toggleable 3D dot markers for major cities and capitals across Thailand, Laos, USA, and Japan (`แสดงจุดเมืองสำคัญ` toggle in Settings and ControlPanel).
- **Interactive Map Tutorial in Settings:** Added a `Tutorial` button in Settings opening a clear bilingual guide (`TutorialModal`) explaining pan, rotate, zoom, quick quiz shortcuts, and city pins.
- **Unobstructed Isan Provinces & Cleaner Sidebar:** Moved the on-map `"ไปยังลาว →"` button strictly inside Laos territory (`Savannakhet` interior) so northeastern Thai provinces remain unobstructed, and removed the bottom drag/pinch tip footer from the left panel.

### Patch 0.4
- **On-Map Neighbor Country Switching:** Removed the TopBar segmented country switcher. The neighboring country (**Laos** when viewing Thailand, or **Thailand** when viewing Laos) renders gently on the 3D map canvas with a clickable floating button (`ไปยังประเทศลาว →` / `ไปยังประเทศไทย →`) and clickable 3D landmass.
- **Removed Inner / Outer Zone Splits:** Removed Inner Core / Outer Ring filters (`โซนชั้นใน` / `โซนรอบนอก`), color splits, and camera zoom buttons.
- **Full Nationwide Districts & Subdistricts Default:** Switching to `อำเภอ / เขต` or `ตำบล / แขวง` displays the **entire country layout** (all **928 districts** and **7,436 subdistricts** across all 77 provinces, filterable by the 6 region tabs) using a high-speed merged WebGL geometry layer instead of defaulting to Central Region or Bangkok.
- **Complete Thai Translations for Laos Districts:** Added accurate Thai transcriptions for all **148 districts** across all 18 Laos divisions.
- **Home Motion Background & UI Spacing Polish:** Added flowing cartographic icon motion & soft orbs behind the Home screen, constrained Home province selector dropdown cleanly inside the card width, increased spacing gap between the `7erra` TopBar and `สำรวจ` ControlPanel, and added an interactive in-app Patch Notes (`0.0 – 0.4`) tab inside AboutModal.

### Patch 0.3
- Rebranded to **7erra** with bundled **TEPC CMPrasanmit** (Regular, Bold, Italic, Bold Italic) exclusively and enlarged base typography; removed Google Sans and rivers.
- Labeled Thailand as **76 จังหวัด และ 1 การปกครองพิเศษ**, added **6 Region Tabs**, attached official provincial mottos (`คำขวัญประจำจังหวัด`) for all 77 units, and introduced **Laos** (17 provinces + 1 Capital Prefecture, 148 districts).
- Replaced nested boxes with clean hairline dividers, removed checkmarks from Explore mode (recording progress strictly from Locate & Recall quizzes), swapped camera controls (Left-drag / 1-finger = Pan, Right-drag / 2-finger = Rotate), disabled deep/auto quiz zooms, and capped mobile bottom sheets at 25–30% viewport height.

### Patch 0.2
- Expanded coverage to all 77 provinces (6 official regions), 928 districts, and 7,436 subdistricts with Central Thailand focus, Home screen, Username, Settings modal, optical 3D centering, and inline subdistrict lists.

### Patch 0.1
- Added Samut Prakan (6 districts, 50 subdistricts), A+ / A- text scaling, split combined Bangkok subdistrict geometries, improved search bar spacing, and separated quiz counters.

### Patch 0.0
- Initial launch featuring custom 3D extruded map of Bangkok (50 districts, 180 subdistricts), Explore / Locate / Recall modes, TH/EN bilingual support, Dark & Light themes, and CMPrasanmit typography.

## Development
```bash
npm install
npm run dev
```

## Credits & Attribution
- **Thailand Boundaries & Administrative Data:** [GeoThai](https://github.com/GeoThai/boundaries) (OCHA COD-AB / Royal Thai Survey Department & DOPA, CC BY 3.0 IGO / CC BY 4.0)
- **Laos Boundaries:** geoBoundaries ADM1 & ADM2 (William & Mary geoLab, CC BY 4.0)
- **Typography:** TEPC CMPrasanmit
