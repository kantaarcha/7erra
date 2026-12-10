# Terraguessr — Patch 0.2

> 3D Cartographic Memory Studio for Thailand — **77 Provinces (6 Official Regions)**, **928 Districts/Khet**, **7,436 Subdistricts/Tambon**, and **13 Major Rivers Lineup**.

## Patch 0.2 Updates
- **Full Thailand (77 Provinces / 6 Regions) & Central Thailand (22 Provinces / 232 Districts):** Complete administrative hierarchy across all 77 provinces, 928 districts, and 7,436 subdistricts based on the official 6-region National Geographical Committee classification.
- **13 Major Rivers Lineup:** Always-on 3D river network (Chao Phraya, Ping, Wang, Yom, Nan, Pa Sak, Tha Chin, Mae Klong, Bang Pakong, Mun, Chi, Mekong, Tapi) with interactive lineup inspector (removed standalone Chao Phraya toggle mode).
- **Home Screen & Username:** Welcome screen with customizable username, player stats, and quick launch cards for Thailand, Central Region, or any of the 77 provinces.
- **Google Sans Default Font + Settings Modal:** Bundled `Google Sans` (Thai + Latin) as default font alongside optional `CMPrasanmit`, plus toggles for Camera Auto-Follow, River Labels, Strict Spelling, Theme, and Text Size.
- **Centered 3D Viewport & Auto-Follow:** Optical camera view offset clears the left sidebar so the 3D map centers cleanly in the open canvas, and clicking any area auto-follows with the camera.
- **Inline Subdistricts & Dropdown Polish:** Clicking a district displays all its subdistricts inline and lets you quiz per-province or per-district; fixed select chevron alignment so dropdown arrows sit cleanly inside.

## Development
```bash
npm install
npm run dev
```

## Credits & Attribution
- **Boundaries & Administrative Data:** [GeoThai](https://github.com/GeoThai/boundaries) (OCHA COD-AB / Royal Thai Survey Department & DOPA, CC BY 3.0 IGO / CC BY 4.0)
- **Typography:** Google Sans & TEPC CMPrasanmit
