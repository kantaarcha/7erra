# Terraforge (`terrastack`) — Patch 0.0

> 3D Cartographic Memory Studio for memorizing administrative divisions — starting with Bangkok's **50 districts (เขต)** and **180 subdistricts (แขวง)**.

## Patch 0.0 Highlights
- **Custom 3D Map Engine (No Basemap):** Built with Three.js & React Three Fiber (`ExtrudeGeometry` + crisp border lines + Chao Phraya River 3D ribbon).
- **Bangkok Complete Dataset:** 50 districts & 180 subdistricts (169 boundary polygons including 7 post-2022 DOPA multi-khwaeng zones) with Thai/English names, postal codes, and area metrics.
- **3 Memorization Modes:**
  - **Explore:** Hover/click any 3D block, inspect details, view Mastery Heatmap, and drill down from a district into its subdistricts.
  - **Locate (Click Quiz):** Randomized quiz prioritizing weaker areas, with zone hints and skip controls.
  - **Recall (Type Quiz):** Smart bilingual input supporting Thai & English, automatic prefix stripping (`เขต`, `แขวง`, `Khet`, `Khwaeng`), common romanizations, and gentle typo tolerance.
- **Bilingual UI & Typography:** Switchable Thai / English interface and quiz prompts, styled with **TEPC CMPrasanmit** (Regular, Bold, Italic, Bold Italic) and a color palette matched to the Terraforge 3D logo.
- **Responsive Desktop & Mobile Views:** Adaptive floating sidebar on desktop and collapsible touch-friendly bottom sheet on phones.

## Development
```bash
npm install
npm run dev
```

## Credits & Attribution
- **Boundaries & Administrative Data:** [GeoThai](https://github.com/GeoThai/boundaries) (OCHA COD-AB / Royal Thai Survey Department & DOPA, CC BY 3.0 IGO / CC BY 4.0)
- **Typography:** TEPC CMPrasanmit (Somsak Ngamrungsirichien & Kanlayanamit Noraratputti)
