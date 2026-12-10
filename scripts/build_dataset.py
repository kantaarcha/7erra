#!/usr/bin/env python3
"""Build province datasets (Bangkok TH-10 & Samut Prakan TH-11) from GeoThai open boundaries."""

import json
import math
import os
from collections import defaultdict

GEO_DIR = os.environ.get(
    "GEO_SRC_DIR",
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/8787e0d9-0703-4fe5-9c9e-4145af96b9ec/scratch/geo",
)
OUT_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "src",
    "data",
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
        return [round(sum(xs) / len(xs), 5), round(sum(ys) / len(ys), 5)]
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
    polys = (
        [geom["coordinates"]]
        if geom["type"] == "Polygon"
        else geom["coordinates"]
    )
    total_deg2 = 0.0
    best_ring = None
    best_area = -1.0
    for poly in polys:
        if not poly or not poly[0]:
            continue
        outer = poly[0]
        a = abs(ring_area_signed(outer))
        total_deg2 += a
        if a > best_area:
            best_area = a
            best_ring = outer
        for hole in poly[1:]:
            total_deg2 -= abs(ring_area_signed(hole))

    centroid = ring_centroid(best_ring) if best_ring else [100.55, 13.72]
    km_per_deg_lat = 110.574
    km_per_deg_lon = 111.320 * math.cos(math.radians(centroid[1]))
    area_sqkm = round(max(0.01, total_deg2 * km_per_deg_lat * km_per_deg_lon), 2)
    return centroid, area_sqkm


def clip_ring_halfplane(ring, p1, p2, keep_left=True):
    """Sutherland-Hodgman polygon clip against directed line p1 -> p2."""
    if len(ring) < 3:
        return []
    pts = ring[:-1] if ring[0] == ring[-1] else list(ring)
    if len(pts) < 3:
        return []

    ax, ay = p1
    bx, by = p2
    dx, dy = bx - ax, by - ay

    def side(pt):
        val = dx * (pt[1] - ay) - dy * (pt[0] - ax)
        return val if keep_left else -val

    def intersect(a, b):
        sa = side(a)
        sb = side(b)
        denom = sa - sb
        if abs(denom) < 1e-14:
            return [round(a[0], 5), round(a[1], 5)]
        t = sa / denom
        return [
            round(a[0] + t * (b[0] - a[0]), 5),
            round(a[1] + t * (b[1] - a[1]), 5),
        ]

    out = []
    prev = pts[-1]
    prev_in = side(prev) >= 0
    for curr in pts:
        curr_in = side(curr) >= 0
        if curr_in:
            if not prev_in:
                out.append(intersect(prev, curr))
            out.append([round(curr[0], 5), round(curr[1], 5)])
        elif prev_in:
            out.append(intersect(prev, curr))
        prev = curr
        prev_in = curr_in

    if len(out) < 3:
        return []
    if out[0] != out[-1]:
        out.append(out[0])
    return out


def clip_geom_halfplane(geom, p1, p2, keep_left=True):
    polys = (
        [geom["coordinates"]]
        if geom["type"] == "Polygon"
        else geom["coordinates"]
    )
    clipped_polys = []
    for poly in polys:
        outer = clip_ring_halfplane(poly[0], p1, p2, keep_left)
        if not outer or abs(ring_area_signed(outer)) < 1e-10:
            continue
        holes = []
        for h in poly[1:]:
            ch = clip_ring_halfplane(h, p1, p2, keep_left)
            if ch and abs(ring_area_signed(ch)) >= 1e-10:
                holes.append(ch)
        clipped_polys.append([outer] + holes)

    if not clipped_polys:
        return None
    if len(clipped_polys) == 1:
        return {"type": "Polygon", "coordinates": clipped_polys[0]}
    return {"type": "MultiPolygon", "coordinates": clipped_polys}


def split_shared_bangkok_geometry(district_code, geom):
    """
    Split the 7 DOPA post-2022 Bangkok shared polygons along their real-world
    Gazette dividing roads/canals so all 180 subdistricts have distinct 3D shapes.
    Returns dict[subdistrict_code -> GeoJSON geometry].
    """
    if district_code == "1009":
        # Phra Khanong: Sukhumvit Rd divides West (Phra Khanong Tai) & East (Bang Chak)
        p1, p2 = (100.6085, 13.675), (100.5990, 13.710)
        return {
            "100910": clip_geom_halfplane(geom, p1, p2, keep_left=True),   # Phra Khanong Tai (West)
            "100905": clip_geom_halfplane(geom, p1, p2, keep_left=False),  # Bang Chak (East)
        }

    if district_code == "1014":
        # Phaya Thai: Phahonyothin Rd divides West (Phaya Thai) & East (Sam Sen Nai)
        p1, p2 = (100.5400, 13.760), (100.5515, 13.802)
        return {
            "101406": clip_geom_halfplane(geom, p1, p2, keep_left=True),   # Phaya Thai (West)
            "101401": clip_geom_halfplane(geom, p1, p2, keep_left=False),  # Sam Sen Nai (East)
        }

    if district_code == "1026":
        # Din Daeng: Mitmaitri - Pracha Songkhro divides North (Ratchadaphisek) & South (Din Daeng)
        p1, p2 = (100.542, 13.7715), (100.578, 13.7765)
        return {
            "102602": clip_geom_halfplane(geom, p1, p2, keep_left=True),   # Ratchadaphisek (North)
            "102601": clip_geom_halfplane(geom, p1, p2, keep_left=False),  # Din Daeng (South)
        }

    if district_code == "1034":
        # Suan Luang: West = Suan Luang, NE = Phatthanakan, SE = On Nut
        p_ew1, p_ew2 = (100.620, 13.700), (100.627, 13.752)
        west = clip_geom_halfplane(geom, p_ew1, p_ew2, keep_left=True)
        east = clip_geom_halfplane(geom, p_ew1, p_ew2, keep_left=False)
        p_ns1, p_ns2 = (100.595, 13.733), (100.665, 13.730)
        ne = clip_geom_halfplane(east, p_ns1, p_ns2, keep_left=True)
        se = clip_geom_halfplane(east, p_ns1, p_ns2, keep_left=False)
        return {
            "103401": west,  # Suan Luang
            "103403": ne,    # Phatthanakan
            "103402": se,    # On Nut
        }

    if district_code == "1044":
        # Saphan Sung: South = Thap Chang, NW = Saphan Sung, NE = Rat Phatthana
        p_ns1, p_ns2 = (100.655, 13.760), (100.720, 13.758)
        north = clip_geom_halfplane(geom, p_ns1, p_ns2, keep_left=True)
        south = clip_geom_halfplane(geom, p_ns1, p_ns2, keep_left=False)
        p_ew1, p_ew2 = (100.684, 13.730), (100.692, 13.802)
        nw = clip_geom_halfplane(north, p_ew1, p_ew2, keep_left=True)
        ne = clip_geom_halfplane(north, p_ew1, p_ew2, keep_left=False)
        return {
            "104401": nw,     # Saphan Sung
            "104402": ne,     # Rat Phatthana
            "104403": south,  # Thap Chang
        }

    if district_code == "1047":
        # Bang Na: Bang Na-Trat Rd divides North (Bang Na Nuea) & South (Bang Na Tai)
        p1, p2 = (100.578, 13.675), (100.656, 13.662)
        return {
            "104702": clip_geom_halfplane(geom, p1, p2, keep_left=True),   # Bang Na Nuea
            "104703": clip_geom_halfplane(geom, p1, p2, keep_left=False),  # Bang Na Tai
        }

    if district_code == "1050":
        # Bang Bon: Kanchanaphisek Rd (W vs E) & Ekachai Rd (N vs S)
        p_ew1, p_ew2 = (100.404, 13.615), (100.409, 13.695)
        west = clip_geom_halfplane(geom, p_ew1, p_ew2, keep_left=True)
        east = clip_geom_halfplane(geom, p_ew1, p_ew2, keep_left=False)
        p_ns1, p_ns2 = (100.340, 13.653), (100.450, 13.670)
        nw = clip_geom_halfplane(west, p_ns1, p_ns2, keep_left=True)
        sw = clip_geom_halfplane(west, p_ns1, p_ns2, keep_left=False)
        ne = clip_geom_halfplane(east, p_ns1, p_ns2, keep_left=True)
        se = clip_geom_halfplane(east, p_ns1, p_ns2, keep_left=False)
        return {
            "105002": nw,  # Bang Bon Nuea
            "105003": sw,  # Bang Bon Tai
            "105004": ne,  # Khlong Bang Phran
            "105005": se,  # Khlong Bang Bon
        }

    return {}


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
        ("bang phli", "bangplee"),
        ("bang bo", "bangbo"),
        ("bang sao thong", "bangsaothong"),
        ("phra pradaeng", "prapradaeng"),
        ("phra samut chedi", "prasamutchedi"),
        ("samut prakan", "samutprakarn"),
        ("mueang", "muang"),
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
        ("pak nam", "paknam"),
        ("samrong", "sumrong"),
        ("suvarnabhumi", "suvarnabhumi"),
    ]
    for src, dst in replacements:
        if src in en_low:
            v = en_low.replace(src, dst)
            aliases.add(v)
            aliases.add(v.replace(" ", ""))

    if clean_th == "ป้อมปราบศัตรูพ่าย":
        aliases.update(["ป้อมปราบ", "pom prap"])
    if clean_th == "พระบรมมหาราชวัง":
        aliases.update(["grand palace"])
    if clean_th == "สัมพันธวงศ์":
        aliases.update(["เยาวราช", "yaowarat"])
    if clean_th == "เมืองสมุทรปราการ":
        aliases.update(["เมือง", "ปากน้ำ", "mueang", "paknam"])

    return sorted(aliases)


def extract_river_chain(d_feats, east_codes, west_codes):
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
    for ft in d_feats:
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

    # Walk longest connected component from northernmost endpoint
    visited_global = set()
    best_path = []
    for node in adj:
        if node in visited_global:
            continue
        # BFS component
        comp = []
        q = [node]
        visited_global.add(node)
        while q:
            u = q.pop()
            comp.append(u)
            for v in adj[u]:
                if v not in visited_global:
                    visited_global.add(v)
                    q.append(v)
        endpoints = [pt for pt in comp if len(adj[pt]) == 1]
        start = max(endpoints, key=lambda p: p[1]) if endpoints else max(comp, key=lambda p: p[1])
        path = [start]
        seen = {start}
        cur = start
        while True:
            nexts = [n for n in adj[cur] if n not in seen]
            if not nexts:
                break
            nxt = nexts[0]
            seen.add(nxt)
            path.append(nxt)
            cur = nxt
        if len(path) > len(best_path):
            best_path = path

    return [[p[0], p[1]] for p in best_path]


def build_province(
    province_code: str,
    province_name: dict,
    district_type: dict,
    subdistrict_type: dict,
    inner_codes: set[str],
    river_east: set[str],
    river_west: set[str],
    d_raw,
    s_raw,
    s_meta_raw,
    split_bkk: bool = False,
):
    d_feats = sorted(
        [ft for ft in d_raw["features"] if ft["properties"].get("province_code") == province_code],
        key=lambda ft: ft["properties"]["code"],
    )
    s_feats = [
        ft for ft in s_raw["features"] if ft["properties"].get("province_code") == province_code
    ]
    s_meta = sorted(
        [x for x in s_meta_raw if str(x.get("province_code")) == province_code],
        key=lambda x: x["code"],
    )

    sub_by_district = defaultdict(list)
    meta_by_code = {}
    for item in s_meta:
        meta_by_code[item["code"]] = item
        sub_by_district[item["district_code"]].append(item)

    prefixes_d_th = ["เขต", "อำเภอ", "อ."]
    prefixes_d_en = ["khet", "amphoe", "district"]
    prefixes_s_th = ["แขวง", "ตำบล", "ต."]
    prefixes_s_en = ["khwaeng", "tambon", "subdistrict"]

    districts = []
    for ft in d_feats:
        props = ft["properties"]
        code = props["code"]
        raw_th = props["name_th"] or ""
        clean_th = (
            raw_th[3:] if raw_th.startswith("เขต") else
            raw_th[5:] if raw_th.startswith("อำเภอ") else raw_th
        )
        clean_en = props["name_en"] or ""
        centroid, area_sqkm = geom_metrics(ft["geometry"])

        districts.append(
            {
                "id": code,
                "code": code,
                "countryCode": "TH",
                "adminLevel": 2,
                "parentId": province_code,
                "typeLabel": district_type,
                "name": {"th": clean_th, "en": clean_en},
                "aliases": build_aliases(clean_th, clean_en, prefixes_d_th, prefixes_d_en),
                "centroid": centroid,
                "areaSqKm": area_sqkm,
                "isInnerCore": code in inner_codes or (province_code == "10" and area_sqkm < 12.0),
                "subdistrictCount": len(sub_by_district[code]),
                "geometry": ft["geometry"],
            }
        )

    subdistrict_shapes = []
    code_to_shape = {}
    shape_idx = 0

    for ft in s_feats:
        props = ft["properties"]
        codes = props.get("codes") or ([props["code"]] if props.get("code") else [])
        dist_code = props["district_code"]

        if split_bkk and len(codes) > 1:
            split_map = split_shared_bangkok_geometry(dist_code, ft["geometry"])
            for sub_code in codes:
                sub_geom = split_map.get(sub_code)
                if not sub_geom:
                    raise RuntimeError(f"Failed splitting {dist_code} -> {sub_code}")
                shape_id = f"shape-{dist_code}-{shape_idx:03d}"
                shape_idx += 1
                centroid, area_sqkm = geom_metrics(sub_geom)
                subdistrict_shapes.append(
                    {
                        "shapeId": shape_id,
                        "districtCode": dist_code,
                        "codes": [sub_code],
                        "isShared": False,
                        "centroid": centroid,
                        "areaSqKm": area_sqkm,
                        "geometry": sub_geom,
                    }
                )
                code_to_shape[sub_code] = (shape_id, [])
        else:
            shape_id = f"shape-{dist_code}-{shape_idx:03d}"
            shape_idx += 1
            centroid, area_sqkm = geom_metrics(ft["geometry"])
            subdistrict_shapes.append(
                {
                    "shapeId": shape_id,
                    "districtCode": dist_code,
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
    for item in s_meta:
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
                "typeLabel": subdistrict_type,
                "name": {"th": clean_th, "en": clean_en},
                "aliases": build_aliases(clean_th, clean_en, prefixes_s_th, prefixes_s_en),
                "postalCodes": item.get("postal_codes", []),
                "shapeId": shape_id,
                "sharedWith": shared_with,
            }
        )

    river_coords = extract_river_chain(d_feats, river_east, river_west)

    return {
        "meta": {
            "countryCode": "TH",
            "provinceCode": province_code,
            "name": province_name,
            "districtType": district_type,
            "subdistrictType": subdistrict_type,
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


def main():
    with open(os.path.join(GEO_DIR, "districts.geojson"), encoding="utf-8") as f:
        d_raw = json.load(f)
    with open(os.path.join(GEO_DIR, "subdistricts.geojson"), encoding="utf-8") as f:
        s_raw = json.load(f)
    with open(os.path.join(GEO_DIR, "geothai_subdistricts.json"), encoding="utf-8") as f:
        s_meta_raw = json.load(f)

    os.makedirs(OUT_DIR, exist_ok=True)

    # 1. Bangkok (TH-10): 50 Khet / 180 Khwaeng (all 180 separated!)
    bkk = build_province(
        province_code="10",
        province_name={"th": "กรุงเทพมหานคร", "en": "Bangkok"},
        district_type={"th": "เขต", "en": "District"},
        subdistrict_type={"th": "แขวง", "en": "Subdistrict"},
        inner_codes={
            "1001", "1002", "1004", "1007", "1008", "1013", "1014",
            "1015", "1016", "1017", "1018", "1026", "1028", "1037",
        },
        river_east={"1029", "1002", "1001", "1013", "1004", "1028", "1012", "1031"},
        river_west={"1025", "1020", "1016", "1015", "1018", "1024"},
        d_raw=d_raw,
        s_raw=s_raw,
        s_meta_raw=s_meta_raw,
        split_bkk=True,
    )
    with open(os.path.join(OUT_DIR, "th-10.json"), "w", encoding="utf-8") as f:
        json.dump(bkk, f, ensure_ascii=False, separators=(",", ":"))

    # 2. Samut Prakan (TH-11): 6 Amphoe / 50 Tambon
    spk = build_province(
        province_code="11",
        province_name={"th": "สมุทรปราการ", "en": "Samut Prakan"},
        district_type={"th": "อำเภอ", "en": "Amphoe"},
        subdistrict_type={"th": "ตำบล", "en": "Tambon"},
        inner_codes={"1101", "1104", "1105"},  # Riverside / urban core amphoe
        river_east={"1101"},
        river_west={"1104", "1105"},
        d_raw=d_raw,
        s_raw=s_raw,
        s_meta_raw=s_meta_raw,
        split_bkk=False,
    )
    with open(os.path.join(OUT_DIR, "th-11.json"), "w", encoding="utf-8") as f:
        json.dump(spk, f, ensure_ascii=False, separators=(",", ":"))

    # Remove legacy bangkok.json if present
    legacy = os.path.join(OUT_DIR, "bangkok.json")
    if os.path.exists(legacy):
        os.remove(legacy)

    for code, data in [("th-10", bkk), ("th-11", spk)]:
        m = data["meta"]
        size_kb = os.path.getsize(os.path.join(OUT_DIR, f"{code}.json")) / 1024.0
        print(
            f"Built {code}.json ({m['name']['en']}): {m['districtCount']} districts, "
            f"{m['subdistrictCount']} subdistricts ({m['subdistrictShapeCount']} individual shapes), "
            f"river pts={len(data['river']['coordinates'])}, size={size_kb:.1f} KB"
        )


if __name__ == "__main__":
    main()
