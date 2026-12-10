#!/usr/bin/env python3
"""Build Bangkok 50-district & 180-subdistrict 3D map dataset from GeoThai open boundaries."""

import json
import math
import os
from collections import defaultdict

GEO_DIR = os.environ.get(
    "GEO_SRC_DIR",
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/8787e0d9-0703-4fe5-9c9e-4145af96b9ec/scratch/geo",
)
OUT_PATH = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "public",
    "data",
    "bangkok.json",
)


def ring_area_signed(ring):
    area = 0.0
    n = len(ring)
    for i in range(n - 1):
        x1, y1 = ring[i]
        x2, y2 = ring[i + 1]
        area += x1 * y2 - x2 * y1
    return 0.5 * area


def ring_centroid(ring):
    a = ring_area_signed(ring)
    if abs(a) < 1e-12:
        xs = [p[0] for p in ring]
        ys = [p[1] for p in ring]
        return [sum(xs) / len(xs), sum(ys) / len(ys)]
    cx = 0.0
    cy = 0.0
    for i in range(len(ring) - 1):
        x1, y1 = ring[i]
        x2, y2 = ring[i + 1]
        cross = x1 * y2 - x2 * y1
        cx += (x1 + x2) * cross
        cy += (y1 + y2) * cross
    return [round(cx / (6.0 * a), 5), round(cy / (6.0 * a), 5)]


def geom_metrics(geom):
    """Compute approximate area in km^2 and visual centroid (from largest outer ring)."""
    polys = (
        [geom["coordinates"]]
        if geom["type"] == "Polygon"
        else geom["coordinates"]
    )
    total_deg2 = 0.0
    best_ring = None
    best_area = -1.0
    for poly in polys:
        outer = poly[0]
        a = abs(ring_area_signed(outer))
        total_deg2 += a
        if a > best_area:
            best_area = a
            best_ring = outer
        for hole in poly[1:]:
            total_deg2 -= abs(ring_area_signed(hole))

    centroid = ring_centroid(best_ring) if best_ring else [100.5, 13.75]
    # Approx conversion at Bangkok latitude (~13.75 deg N)
    km_per_deg_lat = 110.574
    km_per_deg_lon = 111.320 * math.cos(math.radians(centroid[1]))
    area_sqkm = round(max(0.01, total_deg2 * km_per_deg_lat * km_per_deg_lon), 2)
    return centroid, area_sqkm


def build_aliases(th_name: str, en_name: str, prefixes_th: list[str], prefixes_en: list[str]):
    aliases = set()
    clean_th = th_name.strip()
    clean_en = en_name.strip()
    aliases.add(clean_th)
    aliases.add(clean_en.lower())
    aliases.add(clean_en.lower().replace(" ", ""))
    aliases.add(clean_en.lower().replace("-", " "))
    for p in prefixes_th:
        aliases.add(f"{p}{clean_th}")
        aliases.add(f"{p} {clean_th}")
    for p in prefixes_en:
        aliases.add(f"{p} {clean_en}".lower())

    # Common Bangkok romanization variations
    en_low = clean_en.lower()
    replacements = [
        ("khlong", "klong"),
        ("phaya", "paya"),
        ("thon buri", "thonburi"),
        ("sathon", "sathorn"),
        ("lat phrao", "ladprao"),
        ("lat krabang", "ladkrabang"),
        ("bang kapi", "bangkapi"),
        ("bang sue", "bangsu"),
        ("bang na", "bangna"),
        ("bang rak", "bangrak"),
        ("chatuchak", "jatujak"),
        ("ratchathewi", "rachathewi"),
        ("phasi charoen", "pasicharoen"),
        ("wang thonglang", "wangthonglang"),
        ("hua mak", "huamak"),
        ("on nut", "onnut"),
        ("phra khanong", "phrakhanong"),
        ("samphanthawong", "sampanthawong"),
        ("pom prap sattru phai", "pom prap"),
        ("thung khru", "thungkru"),
        ("rat burana", "ratburana"),
        ("chom thong", "chomthong"),
    ]
    for src, dst in replacements:
        if src in en_low:
            v = en_low.replace(src, dst)
            aliases.add(v)
            aliases.add(v.replace(" ", ""))

    # Short forms for long names
    if clean_th == "ป้อมปราบศัตรูพ่าย":
        aliases.update(["ป้อมปราบ", "pom prap"])
    if clean_th == "พระบรมมหาราชวัง":
        aliases.update(["grand palace"])
    if clean_th == "สัมพันธวงศ์":
        aliases.update(["เยาวราช", "yaowarat"])

    return sorted(aliases)


def extract_chao_phraya(bkk_districts):
    """Extract ordered Chao Phraya river centerline from shared edges between east & west banks."""
    east_codes = {"1029", "1002", "1001", "1013", "1004", "1028", "1012", "1031"}
    west_codes = {"1025", "1020", "1016", "1015", "1018", "1024"}

    def edges_from_geom(geom):
        edges = set()
        polys = (
            [geom["coordinates"]]
            if geom["type"] == "Polygon"
            else geom["coordinates"]
        )
        for poly in polys:
            for ring in poly:
                for i in range(len(ring) - 1):
                    p1 = (round(ring[i][0], 4), round(ring[i][1], 4))
                    p2 = (round(ring[i + 1][0], 4), round(ring[i + 1][1], 4))
                    if p1 != p2:
                        edges.add(tuple(sorted([p1, p2])))
        return edges

    east_edges = set()
    west_edges = set()
    for ft in bkk_districts:
        c = ft["properties"]["code"]
        if c in east_codes:
            east_edges.update(edges_from_geom(ft["geometry"]))
        elif c in west_codes:
            west_edges.update(edges_from_geom(ft["geometry"]))

    shared_edges = east_edges & west_edges
    adj = defaultdict(list)
    for a, b in shared_edges:
        adj[a].append(b)
        adj[b].append(a)

    # Find endpoints (degree 1) and pick northernmost start
    endpoints = [pt for pt, nbrs in adj.items() if len(nbrs) == 1]
    if not endpoints:
        return []
    start = max(endpoints, key=lambda p: p[1])

    path = [start]
    visited = {start}
    cur = start
    while True:
        nexts = [n for n in adj[cur] if n not in visited]
        if not nexts:
            break
        nxt = nexts[0]
        visited.add(nxt)
        path.append(nxt)
        cur = nxt

    return [[p[0], p[1]] for p in path]


def main():
    with open(os.path.join(GEO_DIR, "districts.geojson"), encoding="utf-8") as f:
        d_raw = json.load(f)
    with open(os.path.join(GEO_DIR, "subdistricts.geojson"), encoding="utf-8") as f:
        s_raw = json.load(f)
    with open(os.path.join(GEO_DIR, "geothai_subdistricts.json"), encoding="utf-8") as f:
        s_meta_raw = json.load(f)

    bkk_d_feats = sorted(
        [ft for ft in d_raw["features"] if ft["properties"].get("province_code") == "10"],
        key=lambda ft: ft["properties"]["code"],
    )
    bkk_s_feats = [
        ft for ft in s_raw["features"] if ft["properties"].get("province_code") == "10"
    ]
    bkk_s_meta = sorted(
        [x for x in s_meta_raw if str(x.get("province_code")) == "10"],
        key=lambda x: x["code"],
    )

    sub_by_district = defaultdict(list)
    meta_by_code = {}
    for item in bkk_s_meta:
        meta_by_code[item["code"]] = item
        sub_by_district[item["district_code"]].append(item)

    # Inner Bangkok district codes (core historic & dense urban districts)
    inner_codes = {
        "1001", "1002", "1004", "1007", "1008", "1013", "1014",
        "1015", "1016", "1017", "1018", "1026", "1028", "1037",
    }

    districts = []
    for ft in bkk_d_feats:
        props = ft["properties"]
        code = props["code"]
        raw_th = props["name_th"] or ""
        clean_th = raw_th[3:] if raw_th.startswith("เขต") else raw_th
        clean_en = props["name_en"] or ""
        centroid, area_sqkm = geom_metrics(ft["geometry"])

        districts.append(
            {
                "id": code,
                "code": code,
                "countryCode": "TH",
                "adminLevel": 2,
                "parentId": "10",
                "typeLabel": {"th": "เขต", "en": "District"},
                "name": {"th": clean_th, "en": clean_en},
                "aliases": build_aliases(clean_th, clean_en, ["เขต", "อ."], ["khet", "district"]),
                "centroid": centroid,
                "areaSqKm": area_sqkm,
                "isInnerCore": code in inner_codes or area_sqkm < 12.0,
                "subdistrictCount": len(sub_by_district[code]),
                "geometry": ft["geometry"],
            }
        )

    subdistrict_shapes = []
    code_to_shape = {}
    for idx, ft in enumerate(bkk_s_feats):
        props = ft["properties"]
        codes = props.get("codes") or ([props["code"]] if props.get("code") else [])
        shape_id = f"shape-{props['district_code']}-{idx:03d}"
        centroid, area_sqkm = geom_metrics(ft["geometry"])
        subdistrict_shapes.append(
            {
                "shapeId": shape_id,
                "districtCode": props["district_code"],
                "codes": codes,
                "isShared": len(codes) > 1,
                "centroid": centroid,
                "areaSqKm": area_sqkm,
                "geometry": ft["geometry"],
            }
        )
        for c in codes:
            code_to_shape[c] = (shape_id, [x for x in codes if x != c])

    subdistricts = []
    for item in bkk_s_meta:
        code = item["code"]
        shape_id, shared_with = code_to_shape[code]
        clean_th = item["name_th"].strip()
        clean_en = item["name_en"].strip()
        subdistricts.append(
            {
                "id": code,
                "code": code,
                "countryCode": "TH",
                "adminLevel": 3,
                "districtCode": item["district_code"],
                "typeLabel": {"th": "แขวง", "en": "Subdistrict"},
                "name": {"th": clean_th, "en": clean_en},
                "aliases": build_aliases(clean_th, clean_en, ["แขวง", "ต."], ["khwaeng", "subdistrict"]),
                "postalCodes": item.get("postal_codes", []),
                "shapeId": shape_id,
                "sharedWith": shared_with,
            }
        )

    river_coords = extract_chao_phraya(bkk_d_feats)

    output = {
        "meta": {
            "countryCode": "TH",
            "provinceCode": "10",
            "name": {"th": "กรุงเทพมหานคร", "en": "Bangkok"},
            "version": "2026.12.7",
            "districtCount": len(districts),
            "subdistrictCount": len(subdistricts),
            "subdistrictShapeCount": len(subdistrict_shapes),
            "attribution": "GeoThai (OCHA COD-AB / Royal Thai Survey Department & DOPA)",
        },
        "districts": districts,
        "subdistricts": subdistricts,
        "subdistrictShapes": subdistrict_shapes,
        "river": {
            "name": {"th": "แม่น้ำเจ้าพระยา", "en": "Chao Phraya River"},
            "coordinates": river_coords,
        },
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(output, f, ensure_ascii=False, separators=(",", ":"))

    size_kb = os.path.getsize(OUT_PATH) / 1024.0
    print(
        f"Built {OUT_PATH}: {len(districts)} districts, {len(subdistricts)} subdistricts "
        f"({len(subdistrict_shapes)} shapes), river points={len(river_coords)}, size={size_kb:.1f} KB"
    )


if __name__ == "__main__":
    main()
