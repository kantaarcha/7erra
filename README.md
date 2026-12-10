# 7erra — Patch 0.6

> 3D Cartographic Memory Studio for **Thailand** (**76 Provinces & 1 Special Administrative Area**, 6 Regions, 928 Districts, 7,436 Subdistricts), **Laos** (**17 Provinces & 1 Prefecture**, 3 Regions, 148 Districts), **United States** (**50 States & 50 State Capitals**, 4 Regions, Alaska & Hawaii insets), and **Japan** (**47 Prefectures**, 8 Regions) with tactile Web Audio sound effects and full Thai/English support.

## Release History (Patch 0.0 – 0.6)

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
