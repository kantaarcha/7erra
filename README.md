# Terraguessr — Patch 0.1

> 3D Cartographic Memory Studio for memorizing administrative divisions — supporting **Bangkok (50 Khet / 180 Khwaeng)** and **Samut Prakan (6 Amphoe / 50 Tambon)**.

## Patch 0.1 Updates
- **Renamed to Terraguessr** across UI, metadata, and documentation.
- **Added Samut Prakan (`TH-11`):** 6 Amphoe & 50 Tambon with Chao Phraya River estuary down to the Gulf of Thailand, plus a Province Switcher in the TopBar.
- **Separated all 180 Bangkok Khwaeng (1:1):** Split the 7 combined DOPA post-2022 polygons along their official dividing lines so all 180 Bangkok subdistricts have individual 3D shapes with zero merged names.
- **Text Size Controls (`A-` / `A+`):** Scalable `rem`-based typography across desktop and mobile.
- **Separate Progress View:** Dedicated progress modal breaking down `Explored`, `Located`, and `Recalled` counts per province and administrative level without `0%` / `100%` clutter.
- **Spacing Polish:** Added breathing room between the Explore card and search input.

## Development
```bash
npm install
npm run dev
```

## Credits & Attribution
- **Boundaries & Administrative Data:** [GeoThai](https://github.com/GeoThai/boundaries) (OCHA COD-AB / Royal Thai Survey Department & DOPA, CC BY 3.0 IGO / CC BY 4.0)
- **Typography:** TEPC CMPrasanmit (Somsak Ngamrungsirichien & Kanlayanamit Noraratputti)
