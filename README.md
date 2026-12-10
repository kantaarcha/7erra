# 7erra — Patch 0.3

> 3D Cartographic Memory Studio for **Thailand** (**76 Provinces & 1 Special Administrative Area**, 6 Regions, 928 Districts, 7,436 Subdistricts) and **Laos** (**17 Provinces & 1 Prefecture**, 3 Regions, 148 Districts).

## Patch 0.3 Updates
- **7erra Rebrand & Animated Home Screen:** Renamed the application to **7erra** with a rotating 3D map visible behind the Home screen, default username `คุณภูมิศาสตร์`, and Home access by clicking the top-left `7erra` logo (removed standalone Home button).
- **CMPrasanmit Exclusive Typography:** Removed Google Sans and standardized all text on bundled **TEPC CMPrasanmit** (Regular / Bold / Italic / Bold Italic) with enlarged default readability (`18.5px` base) plus `A-` / `A+` scaling.
- **Thailand 76 + 1, 6 Region Tabs & Official Mottos:** Added 6 quick region filter tabs (`เหนือ`, `กลาง`, `อีสาน`, `ตะวันออก`, `ตะวันตก`, `ใต้`), explicit `76 จังหวัด และ 1 การปกครองพิเศษ` labeling, and official provincial mottos (`คำขวัญประจำจังหวัด`) for all 77 units.
- **Laos Country Support:** Added complete 3D geometry and exploration / quizzes for Laos (17 provinces + Vientiane Capital Prefecture, 148 districts across 3 regions).
- **Intuitive Camera & Gentle Focus:** Removed rivers; swapped camera controls to **Left-drag / 1-finger = Pan**, **Right-drag / 2-finger = Rotate**; clicking areas performs only a gentle pan without diving deep, and quiz answers never zoom automatically.
- **Flat Minimalist UI & 25–30% Mobile Sheet:** Replaced nested boxes with hairline dividers, removed checkmarks from Explore mode (progress saved strictly from Locate & Recall quizzes), enforced proper spacing around `/`, and kept tapped mobile sheets compact at 25–30% screen height.

## Development
```bash
npm install
npm run dev
```

## Credits & Attribution
- **Thailand Boundaries & Administrative Data:** [GeoThai](https://github.com/GeoThai/boundaries) (OCHA COD-AB / Royal Thai Survey Department & DOPA, CC BY 3.0 IGO / CC BY 4.0)
- **Laos Boundaries:** geoBoundaries ADM1 & ADM2 (William & Mary geoLab, CC BY 4.0)
- **Typography:** TEPC CMPrasanmit
