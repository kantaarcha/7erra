#!/usr/bin/env python3
"""
Build complete 7erra dataset:
- src/data/th-provinces.json: Thailand 76 provinces + 1 Special Admin (Bangkok), 6 regions, mottos (NO rivers)
- src/data/th-central-districts.json: 232 Central districts
- src/data/provinces/th-XX.json: Complete district + subdistrict for all 77 Thai units
- src/data/laos.json: Laos 17 provinces + 1 Capital Prefecture (18 ADM1) + 148 districts (ADM2)
"""

import json
import math
import os
from collections import defaultdict

from thai_mottos import THAI_PROVINCIAL_MOTTOS
from laos_meta import LAOS_PROVINCES_META, LAOS_DISTRICTS_TH
from world_meta import (
    US_STATES_META,
    US_STATE_CAPITALS,
    JP_PREFECTURES_META,
    MYANMAR_DIVISIONS_META,
    TH_MAJOR_CITIES,
    LA_MAJOR_CITIES,
)
from world_countries_meta import (
    CHINA_DIVISIONS_META,
    BRAZIL_STATES_META,
    CONTINENT_TH,
    WORLD_PLAYABLE_MAP,
    WORLD_COUNTRIES_TH,
)
from patch09_meta import (
    UK_REGIONS_META,
    FRANCE_REGIONS_META,
    SPAIN_COMMUNITIES_META,
    CANADA_PROVINCES_META,
    AUSTRALIA_STATES_META,
    RUSSIA_SUBJECTS_META,
)
from world_capitals_meta import WORLD_CAPITALS_META
from patch10_meta import (
    ARGENTINA_META,
    MALAYSIA_META,
    CAMBODIA_META,
    INDONESIA_META,
    ITALY_META,
    MEXICO_META,
    TAIWAN_META,
    VIETNAM_META,
    PHILIPPINES_META,
    GERMANY_META,
    INDIA_META,
)
from admin_capitals_meta import (
    LA_CAPITALS,
    MM_CAPITALS,
    CN_CAPITALS,
    BR_CAPITALS,
    JP_CAPITALS,
    GB_CAPITALS,
    FR_CAPITALS,
    ES_CAPITALS,
    CA_CAPITALS,
    AU_CAPITALS,
    RU_CAPITALS,
)
from patch11_meta import (
    EGYPT_META,
    SOUTH_AFRICA_META,
    NIGERIA_META,
    ALGERIA_META,
    ETHIOPIA_META,
    TANZANIA_META,
    SENEGAL_META,
    ZAMBIA_META,
    SOUTH_KOREA_META,
    SAUDI_ARABIA_META,
    POLAND_META,
    CHILE_META,
)

GEO_DIR = os.environ.get(
    "GEO_SRC_DIR",
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/8787e0d9-0703-4fe5-9c9e-4145af96b9ec/scratch/geo",
)
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT_DIR, "src", "data")
PROV_DIR = os.path.join(DATA_DIR, "provinces")


def ring_area_signed(ring):
    area = 0.0
    for i in range(len(ring) - 1):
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


def dp_simplify_ring(ring, tol):
    if len(ring) <= 6 or tol <= 0:
        return ring
    pts = ring[:-1] if ring[0] == ring[-1] else list(ring)
    if len(pts) <= 5:
        return ring

    def perp_dist(pt, a, b):
        dx = b[0] - a[0]
        dy = b[1] - a[1]
        if dx == 0 and dy == 0:
            return math.hypot(pt[0] - a[0], pt[1] - a[1])
        t = ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / (dx * dx + dy * dy)
        t = max(0.0, min(1.0, t))
        return math.hypot(pt[0] - (a[0] + t * dx), pt[1] - (a[1] + t * dy))

    far_idx = max(
        range(1, len(pts)),
        key=lambda i: (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2,
    )

    def simplify_open(seg):
        if len(seg) <= 2:
            return seg
        stack = [(0, len(seg) - 1)]
        keep = [False] * len(seg)
        keep[0] = True
        keep[-1] = True
        while stack:
            s, e = stack.pop()
            if e - s <= 1:
                continue
            max_d = -1.0
            idx = s
            for i in range(s + 1, e):
                d = perp_dist(seg[i], seg[s], seg[e])
                if d > max_d:
                    max_d = d
                    idx = i
            if max_d > tol:
                keep[idx] = True
                stack.append((s, idx))
                stack.append((idx, e))
        return [seg[i] for i, k in enumerate(keep) if k]

    part1 = simplify_open(pts[: far_idx + 1])
    part2 = simplify_open(pts[far_idx:] + [pts[0]])
    merged = part1[:-1] + part2
    if len(merged) < 4:
        return ring
    if merged[0] != merged[-1]:
        merged.append(merged[0])
    return [[round(p[0], 4), round(p[1], 4)] for p in merged]


def simplify_geom(geom, tol):
    if tol <= 0:
        return geom
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
    out_polys = []
    for poly in polys:
        if not poly or not poly[0]:
            continue
        outer = dp_simplify_ring(poly[0], tol)
        if abs(ring_area_signed(outer)) < 1e-10:
            outer = poly[0]
        holes = []
        for h in poly[1:]:
            sh = dp_simplify_ring(h, tol)
            if len(sh) >= 4 and abs(ring_area_signed(sh)) >= 1e-9:
                holes.append(sh)
        out_polys.append([outer] + holes)
    if len(out_polys) == 1:
        return {"type": "Polygon", "coordinates": out_polys[0]}
    return {"type": "MultiPolygon", "coordinates": out_polys}


def geom_metrics(geom):
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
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


def point_in_ring(pt, ring):
    x, y = pt
    inside = False
    n = len(ring)
    for i in range(n - 1):
        x1, y1 = ring[i]
        x2, y2 = ring[i + 1]
        if ((y1 > y) != (y2 > y)) and (x < (x2 - x1) * (y - y1) / ((y2 - y1) or 1e-15) + x1):
            inside = not inside
    return inside


def point_in_geom(pt, geom):
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
    for poly in polys:
        if poly and point_in_ring(pt, poly[0]):
            in_hole = any(point_in_ring(pt, h) for h in poly[1:])
            if not in_hole:
                return True
    return False


def clip_ring_halfplane(ring, p1, p2, keep_left=True):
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
        return [round(a[0] + t * (b[0] - a[0]), 5), round(a[1] + t * (b[1] - a[1]), 5)]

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
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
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
    if district_code == "1009":
        p1, p2 = (100.6085, 13.675), (100.5990, 13.710)
        return {
            "100910": clip_geom_halfplane(geom, p1, p2, keep_left=True),
            "100905": clip_geom_halfplane(geom, p1, p2, keep_left=False),
        }
    if district_code == "1014":
        p1, p2 = (100.5400, 13.760), (100.5515, 13.802)
        return {
            "101406": clip_geom_halfplane(geom, p1, p2, keep_left=True),
            "101401": clip_geom_halfplane(geom, p1, p2, keep_left=False),
        }
    if district_code == "1026":
        p1, p2 = (100.542, 13.7715), (100.578, 13.7765)
        return {
            "102602": clip_geom_halfplane(geom, p1, p2, keep_left=True),
            "102601": clip_geom_halfplane(geom, p1, p2, keep_left=False),
        }
    if district_code == "1034":
        p_ew1, p_ew2 = (100.620, 13.700), (100.627, 13.752)
        west = clip_geom_halfplane(geom, p_ew1, p_ew2, keep_left=True)
        east = clip_geom_halfplane(geom, p_ew1, p_ew2, keep_left=False)
        p_ns1, p_ns2 = (100.595, 13.733), (100.665, 13.730)
        return {
            "103401": west,
            "103403": clip_geom_halfplane(east, p_ns1, p_ns2, keep_left=True),
            "103402": clip_geom_halfplane(east, p_ns1, p_ns2, keep_left=False),
        }
    if district_code == "1044":
        p_ns1, p_ns2 = (100.655, 13.760), (100.720, 13.758)
        north = clip_geom_halfplane(geom, p_ns1, p_ns2, keep_left=True)
        south = clip_geom_halfplane(geom, p_ns1, p_ns2, keep_left=False)
        p_ew1, p_ew2 = (100.684, 13.730), (100.692, 13.802)
        return {
            "104401": clip_geom_halfplane(north, p_ew1, p_ew2, keep_left=True),
            "104402": clip_geom_halfplane(north, p_ew1, p_ew2, keep_left=False),
            "104403": south,
        }
    if district_code == "1047":
        p1, p2 = (100.578, 13.675), (100.656, 13.662)
        return {
            "104702": clip_geom_halfplane(geom, p1, p2, keep_left=True),
            "104703": clip_geom_halfplane(geom, p1, p2, keep_left=False),
        }
    if district_code == "1050":
        p_ew1, p_ew2 = (100.404, 13.615), (100.409, 13.695)
        west = clip_geom_halfplane(geom, p_ew1, p_ew2, keep_left=True)
        east = clip_geom_halfplane(geom, p_ew1, p_ew2, keep_left=False)
        p_ns1, p_ns2 = (100.340, 13.653), (100.450, 13.670)
        return {
            "105002": clip_geom_halfplane(west, p_ns1, p_ns2, keep_left=True),
            "105003": clip_geom_halfplane(west, p_ns1, p_ns2, keep_left=False),
            "105004": clip_geom_halfplane(east, p_ns1, p_ns2, keep_left=True),
            "105005": clip_geom_halfplane(east, p_ns1, p_ns2, keep_left=False),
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
        ("thung khru", "thungkru"),
        ("rat burana", "ratburana"),
        ("chom thong", "chomthong"),
        ("ayutthaya", "ayuthaya"),
        ("phra nakhon si ayutthaya", "ayutthaya"),
        ("nakhon", "nakorn"),
        ("chon buri", "chonburi"),
        ("nonthaburi", "nontaburi"),
        ("pathum thani", "patumthani"),
        ("samut sakhon", "samutsakorn"),
        ("samut songkhram", "samutsongkram"),
        ("suphan buri", "suphanburi"),
        ("phetchabun", "petchabun"),
        ("phetchaburi", "petchaburi"),
        ("lop buri", "lopburi"),
        ("sing buri", "singburi"),
        ("sukhothai", "sukothai"),
        ("phitsanulok", "pitsanulok"),
        ("kamphaeng phet", "kampaengphet"),
        ("chiang mai", "chiangmai"),
        ("chiang rai", "chiangrai"),
        ("khon kaen", "khonkaen"),
        ("udon thani", "udonthani"),
        ("ubon ratchathani", "ubon"),
        ("surat thani", "suratthani"),
    ]
    for src, dst in replacements:
        if src in en_low:
            v = en_low.replace(src, dst)
            aliases.add(v)
            aliases.add(v.replace(" ", ""))

    if clean_th == "กรุงเทพมหานคร":
        aliases.update(["กทม", "กทม.", "กรุงเทพ", "กรุงเทพฯ", "bkk"])
    if clean_th == "พระนครศรีอยุธยา":
        aliases.update(["อยุธยา", "ayutthaya", "ayuthaya"])
    if clean_th == "ป้อมปราบศัตรูพ่าย":
        aliases.update(["ป้อมปราบ", "pom prap"])
    if clean_th == "พระบรมมหาราชวัง":
        aliases.update(["grand palace"])
    if clean_th == "สัมพันธวงศ์":
        aliases.update(["เยาวราช", "yaowarat"])

    return sorted(aliases)


def build_laos():
    a1_path = os.path.join(GEO_DIR, "lao_adm1.geojson")
    a2_path = os.path.join(GEO_DIR, "lao_adm2.geojson")
    with open(a1_path, encoding="utf-8") as f:
        a1 = json.load(f)
    with open(a2_path, encoding="utf-8") as f:
        a2 = json.load(f)

    provinces_raw = []
    for ft in sorted(a1["features"], key=lambda x: x["properties"]["shapeISO"]):
        iso = ft["properties"]["shapeISO"]
        meta = LAOS_PROVINCES_META[iso]
        geom = simplify_geom(ft["geometry"], 0.0025)
        centroid, area = geom_metrics(geom)
        provinces_raw.append({
            "id": iso,
            "code": iso,
            "countryCode": "LA",
            "adminLevel": 1,
            "regionCode": meta["regionCode"],
            "regionName": {"th": meta["regionTh"], "en": meta["regionEn"]},
            "typeLabel": {"th": meta["typeTh"], "en": meta["typeEn"]},
            "districtType": {"th": "เมือง", "en": "District"},
            "subdistrictType": {"th": "บ้าน", "en": "Village"},
            "name": {"th": meta["th"], "en": meta["en"]},
            "motto": meta["motto"],
            "aliases": sorted(set(meta["aliases"] + [meta["en"].lower(), meta["th"]])),
            "centroid": centroid,
            "areaSqKm": area,
            "districtCount": 0,
            "subdistrictCount": 0,
            "isSpecialAdmin": iso == "LA-VT",
            "geometry": geom,
        })

    # Match 148 districts to parent provinces & attach accurate Thai translations
    districts_out = []
    dist_counts = defaultdict(int)
    for idx, ft in enumerate(a2["features"]):
        d_name = ft["properties"]["shapeName"].strip()
        d_geom = simplify_geom(ft["geometry"], 0.0018)
        d_cent, d_area = geom_metrics(d_geom)
        parent = None
        for p in provinces_raw:
            if point_in_geom(d_cent, p["geometry"]):
                parent = p
                break
        if not parent:
            parent = min(
                provinces_raw,
                key=lambda p: (p["centroid"][0] - d_cent[0]) ** 2 + (p["centroid"][1] - d_cent[1]) ** 2,
            )
        pcode = parent["code"]
        dist_counts[pcode] += 1
        dcode = f"{pcode}-{idx + 1:03d}"
        th_name = LAOS_DISTRICTS_TH.get((pcode, d_name))
        if not th_name:
            raise RuntimeError(f"Missing Thai translation for Laos district {(pcode, d_name)}")
        districts_out.append({
            "id": dcode,
            "code": dcode,
            "countryCode": "LA",
            "adminLevel": 2,
            "parentId": pcode,
            "regionCode": parent["regionCode"],
            "provinceName": parent["name"],
            "typeLabel": {"th": "เมือง", "en": "District"},
            "name": {"th": th_name, "en": d_name},
            "aliases": build_aliases(th_name, d_name, ["เมือง"], ["muang", "district"]),
            "centroid": d_cent,
            "areaSqKm": d_area,
            "subdistrictCount": 0,
            "geometry": d_geom,
        })

    for p in provinces_raw:
        p["districtCount"] = dist_counts[p["code"]]

    laos_bundle = {
        "meta": {
            "countryCode": "LA",
            "name": {"th": "ประเทศลาว", "en": "Laos"},
            "version": "geoBoundaries-LAO",
            "provinceCount": len(provinces_raw),
            "districtCount": len(districts_out),
            "attribution": "geoBoundaries (William & Mary geoLab)",
        },
        "regions": [
            {"code": "1", "name": {"th": "ลาวเหนือ", "en": "Northern Laos"}, "provinceCodes": [p["code"] for p in provinces_raw if p["regionCode"] == "1"]},
            {"code": "2", "name": {"th": "ลาวกลาง", "en": "Central Laos"}, "provinceCodes": [p["code"] for p in provinces_raw if p["regionCode"] == "2"]},
            {"code": "3", "name": {"th": "ลาวใต้", "en": "Southern Laos"}, "provinceCodes": [p["code"] for p in provinces_raw if p["regionCode"] == "3"]},
        ],
        "provinces": provinces_raw,
        "districts": districts_out,
        "cities": format_cities(LA_MAJOR_CITIES, "LA"),
    }

    out_path = os.path.join(DATA_DIR, "laos.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(laos_bundle, f, ensure_ascii=False, separators=(",", ":"))
    kb = os.path.getsize(out_path) / 1024.0
    print(f"Built laos.json: {len(provinces_raw)} provinces, {len(districts_out)} districts ({kb:.1f} KB)")


def format_cities(city_rows, country_code, transform_fn=None):
    out = []
    for cid, pcode, th_name, en_name, lon, lat, is_cap in city_rows:
        px, py = transform_fn(lon, lat, pcode) if transform_fn else (lon, lat)
        out.append({
            "id": cid,
            "countryCode": country_code,
            "parentCode": pcode,
            "name": {"th": th_name, "en": en_name},
            "lonLat": [round(px, 4), round(py, 4)],
            "isCapital": bool(is_cap),
        })
    return out


def transform_us_coords(lon, lat, tag):
    # Preserve real geographic world coordinates; wrap tiny easternmost Aleutians past -180
    if lon > 0:
        lon -= 360.0
    return (lon, lat)


def transform_geom_points(geom, state_name):
    def tx_ring(ring):
        return [[round(x, 4), round(y, 4)] for x, y in (transform_us_coords(pt[0], pt[1], state_name) for pt in ring)]

    if geom["type"] == "Polygon":
        return {"type": "Polygon", "coordinates": [tx_ring(r) for r in geom["coordinates"]]}
    polys = []
    for poly in geom["coordinates"]:
        rings = [tx_ring(r) for r in poly]
        # Keep polygons within standard western hemisphere (>= -180 deg) so world edges never clip
        if rings and all(pt[0] >= -180.0 for pt in rings[0]):
            polys.append(rings)
    if not polys:
        polys = [[tx_ring(r) for r in geom["coordinates"][0]]]
    return {
        "type": "MultiPolygon",
        "coordinates": polys,
    }


def build_usa():
    src = os.path.join(GEO_DIR, "us_states.geojson")
    with open(src, encoding="utf-8") as f:
        raw = json.load(f)

    provinces_out = []
    region_map = {}
    for ft in raw["features"]:
        en_name = ft["properties"]["name"].strip()
        if en_name not in US_STATES_META:
            continue
        code, th_name, rcode, r_th, r_en, motto, extra_aliases = US_STATES_META[en_name]
        raw_area_cent, raw_area = geom_metrics(ft["geometry"])

        geom = transform_geom_points(ft["geometry"], en_name)
        geom = simplify_geom(geom, 0.015)
        centroid, _ = geom_metrics(geom)

        provinces_out.append({
            "id": code,
            "code": code,
            "countryCode": "US",
            "adminLevel": 1,
            "regionCode": rcode,
            "regionName": {"th": r_th, "en": r_en},
            "typeLabel": {"th": "รัฐ", "en": "State"},
            "districtType": {"th": "เมืองหลวงรัฐ", "en": "Capital"},
            "subdistrictType": {"th": "", "en": ""},
            "name": {"th": th_name, "en": en_name},
            "motto": motto,
            "aliases": build_aliases(th_name, en_name, ["รัฐ", "มลรัฐ"], ["state"]) + extra_aliases,
            "centroid": centroid,
            "areaSqKm": raw_area,
            "districtCount": 0,
            "subdistrictCount": 0,
            "geometry": geom,
        })
        region_map.setdefault(rcode, {"code": rcode, "name": {"th": r_th, "en": r_en}, "provinceCodes": []})
        region_map[rcode]["provinceCodes"].append(code)

    provinces_out.sort(key=lambda p: p["code"])
    prov_lookup = {p["code"]: p for p in provinces_out}
    cities_out = []
    for cid, pcode, cap_th, cap_en, lon, lat, is_cap, cap_extra in US_STATE_CAPITALS:
        px, py = transform_us_coords(lon, lat, pcode)
        parent = prov_lookup[pcode]
        abbr = pcode.split("-")[1]
        cap_aliases = []
        for raw_a in [
            cap_th,
            cap_en,
            f"{cap_en} {parent['name']['en']}",
            f"{cap_en}, {parent['name']['en']}",
            f"{cap_en} {abbr}",
            f"{cap_en}, {abbr}",
            f"{cap_th} {parent['name']['th']}",
            f"{cap_th}, {parent['name']['th']}",
            *cap_extra,
        ]:
            val = raw_a.strip().lower()
            if val and val not in cap_aliases:
                cap_aliases.append(val)
        cities_out.append({
            "id": cid,
            "countryCode": "US",
            "parentCode": pcode,
            "regionCode": parent["regionCode"],
            "name": {"th": cap_th, "en": cap_en},
            "lonLat": [round(px, 4), round(py, 4)],
            "isCapital": bool(is_cap),
            "aliases": cap_aliases,
        })

    regions_out = [region_map[k] for k in sorted(region_map.keys())]
    bundle = {
        "meta": {
            "countryCode": "US",
            "name": {"th": "สหรัฐอเมริกา", "en": "United States"},
            "version": "PublicaMundi-US-50-WorldCoords",
            "provinceCount": len(provinces_out),
            "regionCount": len(regions_out),
            "attribution": "PublicaMundi US States GeoJSON",
        },
        "regions": regions_out,
        "provinces": provinces_out,
        "cities": cities_out,
    }
    out_path = os.path.join(DATA_DIR, "usa.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(bundle, f, ensure_ascii=False, separators=(",", ":"))
    kb = os.path.getsize(out_path) / 1024.0
    print(f"Built usa.json: {len(provinces_out)} states, {len(cities_out)} state capitals ({kb:.1f} KB)")


def build_japan():
    src = os.path.join(GEO_DIR, "japan_prefs.geojson")
    with open(src, encoding="utf-8") as f:
        raw = json.load(f)

    provinces_out = []
    cities_out = []
    region_map = {}

    for ft in sorted(raw["features"], key=lambda x: x["properties"]["id"]):
        pid = int(ft["properties"]["id"])
        th_name, en_name, rcode, r_th, r_en, t_th, t_en, motto, extra_aliases, cap_th, cap_en, clon, clat = JP_PREFECTURES_META[pid]
        code = f"JP-{pid:02d}"
        geom = simplify_geom(ft["geometry"], 0.0085)
        centroid, area = geom_metrics(geom)

        provinces_out.append({
            "id": code,
            "code": code,
            "countryCode": "JP",
            "adminLevel": 1,
            "regionCode": rcode,
            "regionName": {"th": r_th, "en": r_en},
            "typeLabel": {"th": t_th, "en": t_en},
            "districtType": {"th": "เมืองเอก", "en": "Capital"},
            "subdistrictType": {"th": "", "en": ""},
            "name": {"th": th_name, "en": en_name},
            "motto": motto,
            "isSpecialAdmin": pid in (1, 13, 26, 27),
            "aliases": build_aliases(th_name, en_name, ["จังหวัด", "มหานคร", "มณฑล"], ["prefecture", "ken", "fu", "to"]) + extra_aliases,
            "centroid": centroid,
            "areaSqKm": area,
            "districtCount": 1,
            "subdistrictCount": 0,
            "geometry": geom,
        })

        cities_out.append({
            "id": f"jp-cap-{pid:02d}",
            "countryCode": "JP",
            "parentCode": code,
            "name": {"th": cap_th, "en": cap_en},
            "lonLat": [round(clon, 4), round(clat, 4)],
            "isCapital": pid == 13,
        })

        region_map.setdefault(rcode, {"code": rcode, "name": {"th": r_th, "en": r_en}, "provinceCodes": []})
        region_map[rcode]["provinceCodes"].append(code)

    regions_out = [region_map[k] for k in sorted(region_map.keys())]
    bundle = {
        "meta": {
            "countryCode": "JP",
            "name": {"th": "ประเทศญี่ปุ่น", "en": "Japan"},
            "version": "dataofjapan-47",
            "provinceCount": len(provinces_out),
            "regionCount": len(regions_out),
            "attribution": "dataofjapan/land Japan Prefectures GeoJSON",
        },
        "regions": regions_out,
        "provinces": provinces_out,
        "cities": cities_out,
    }
    out_path = os.path.join(DATA_DIR, "japan.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(bundle, f, ensure_ascii=False, separators=(",", ":"))
    kb = os.path.getsize(out_path) / 1024.0
    print(f"Built japan.json: {len(provinces_out)} prefectures, {len(cities_out)} cities ({kb:.1f} KB)")


def build_myanmar():
    src = os.path.join(GEO_DIR, "mmr_adm1.geojson")
    with open(src, encoding="utf-8") as f:
        raw = json.load(f)

    provinces_out = []
    region_map = {}

    for ft in sorted(raw["features"], key=lambda x: x["properties"]["iso_3166_2"]):
        code = ft["properties"]["iso_3166_2"].strip()
        if code not in MYANMAR_DIVISIONS_META:
            continue
        th_name, en_name, rcode, r_th, r_en, t_th, t_en, motto, extra_aliases = MYANMAR_DIVISIONS_META[code]
        geom = simplify_geom(ft["geometry"], 0.012)
        centroid, area = geom_metrics(geom)

        provinces_out.append({
            "id": code,
            "code": code,
            "countryCode": "MM",
            "adminLevel": 1,
            "regionCode": rcode,
            "regionName": {"th": r_th, "en": r_en},
            "typeLabel": {"th": t_th, "en": t_en},
            "districtType": {"th": "เขตเมือง", "en": "Districts"},
            "subdistrictType": {"th": "", "en": ""},
            "name": {"th": th_name, "en": en_name},
            "motto": motto,
            "isSpecialAdmin": False,
            "aliases": build_aliases(th_name, en_name, ["รัฐ", "เขต", "ภาค"], ["state", "region", "division"]) + extra_aliases,
            "centroid": centroid,
            "areaSqKm": area,
            "districtCount": 0,
            "subdistrictCount": 0,
            "geometry": geom,
        })

        region_map.setdefault(rcode, {"code": rcode, "name": {"th": r_th, "en": r_en}, "provinceCodes": []})
        region_map[rcode]["provinceCodes"].append(code)

    regions_out = [region_map[k] for k in sorted(region_map.keys())]
    bundle = {
        "meta": {
            "countryCode": "MM",
            "name": {"th": "ประเทศเมียนมา", "en": "Myanmar"},
            "version": "NaturalEarth-MMR-14",
            "provinceCount": len(provinces_out),
            "regionCount": len(regions_out),
            "attribution": "Natural Earth 10m Admin-1 Myanmar",
        },
        "regions": regions_out,
        "provinces": provinces_out,
        "cities": [],
    }
    out_path = os.path.join(DATA_DIR, "myanmar.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(bundle, f, ensure_ascii=False, separators=(",", ":"))
    kb = os.path.getsize(out_path) / 1024.0
    print(f"Built myanmar.json: {len(provinces_out)} divisions, {len(regions_out)} regions ({kb:.1f} KB)")


def build_china():
    src = os.path.join(GEO_DIR, "chn_adm1.geojson")
    src_50 = os.path.join(GEO_DIR, "world_countries_50m.geojson")
    with open(src, encoding="utf-8") as f:
        raw = json.load(f)
    with open(src_50, encoding="utf-8") as f:
        raw_50 = json.load(f)

    geom_by_code = {}
    for ft in raw["features"]:
        iso = (ft["properties"].get("iso_3166_2") or "").strip()
        if iso in CHINA_DIVISIONS_META:
            geom_by_code[iso] = simplify_geom(ft["geometry"], 0.025)

    for ft in raw_50["features"]:
        a3 = ft["properties"].get("ADM0_A3")
        if a3 == "HKG":
            geom_by_code["CN-HK"] = simplify_geom(ft["geometry"], 0.004)
        elif a3 == "MAC":
            geom_by_code["CN-MO"] = simplify_geom(ft["geometry"], 0.002)

    provinces_out = []
    region_map = {}

    for code in sorted(CHINA_DIVISIONS_META.keys()):
        if code not in geom_by_code:
            raise RuntimeError(f"Missing China geometry for {code}")
        th_name, en_name, rcode, r_th, r_en, t_th, t_en, motto, extra_aliases = CHINA_DIVISIONS_META[code]
        geom = geom_by_code[code]
        centroid, area = geom_metrics(geom)

        provinces_out.append({
            "id": code,
            "code": code,
            "countryCode": "CN",
            "adminLevel": 1,
            "regionCode": rcode,
            "regionName": {"th": r_th, "en": r_en},
            "typeLabel": {"th": t_th, "en": t_en},
            "districtType": {"th": "เมือง", "en": "Prefectures"},
            "subdistrictType": {"th": "", "en": ""},
            "name": {"th": th_name, "en": en_name},
            "motto": motto,
            "isSpecialAdmin": t_en in ("Municipality", "SAR", "Autonomous Region"),
            "aliases": build_aliases(th_name, en_name, ["มณฑล", "มหานคร", "เขตปกครองตนเอง", "เขตบริหารพิเศษ"], ["province", "municipality", "sar"]) + extra_aliases,
            "centroid": centroid,
            "areaSqKm": area,
            "districtCount": 0,
            "subdistrictCount": 0,
            "geometry": geom,
        })
        region_map.setdefault(rcode, {"code": rcode, "name": {"th": r_th, "en": r_en}, "provinceCodes": []})
        region_map[rcode]["provinceCodes"].append(code)

    regions_out = [region_map[k] for k in sorted(region_map.keys())]
    bundle = {
        "meta": {
            "countryCode": "CN",
            "name": {"th": "ประเทศจีน", "en": "China"},
            "version": "NaturalEarth-CHN-33",
            "provinceCount": len(provinces_out),
            "regionCount": len(regions_out),
            "attribution": "Natural Earth 10m/50m China Provincial Divisions",
        },
        "regions": regions_out,
        "provinces": provinces_out,
        "cities": [],
    }
    out_path = os.path.join(DATA_DIR, "china.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(bundle, f, ensure_ascii=False, separators=(",", ":"))
    kb = os.path.getsize(out_path) / 1024.0
    print(f"Built china.json: {len(provinces_out)} divisions, {len(regions_out)} regions ({kb:.1f} KB)")


def build_brazil():
    src = os.path.join(GEO_DIR, "bra_adm1.geojson")
    with open(src, encoding="utf-8") as f:
        raw = json.load(f)

    provinces_out = []
    region_map = {}

    for ft in sorted(raw["features"], key=lambda x: x["properties"]["iso_3166_2"]):
        code = ft["properties"]["iso_3166_2"].strip()
        if code not in BRAZIL_STATES_META:
            raise RuntimeError(f"Unknown Brazil division {code}")
        th_name, en_name, rcode, r_th, r_en, t_th, t_en, motto, extra_aliases = BRAZIL_STATES_META[code]
        geom = simplify_geom(ft["geometry"], 0.024)
        centroid, area = geom_metrics(geom)

        provinces_out.append({
            "id": code,
            "code": code,
            "countryCode": "BR",
            "adminLevel": 1,
            "regionCode": rcode,
            "regionName": {"th": r_th, "en": r_en},
            "typeLabel": {"th": t_th, "en": t_en},
            "districtType": {"th": "เทศบาล", "en": "Municipalities"},
            "subdistrictType": {"th": "", "en": ""},
            "name": {"th": th_name, "en": en_name},
            "motto": motto,
            "isSpecialAdmin": code == "BR-DF",
            "aliases": build_aliases(th_name, en_name, ["รัฐ", "เขตสหพันธ์"], ["state", "federal district"]) + extra_aliases,
            "centroid": centroid,
            "areaSqKm": area,
            "districtCount": 0,
            "subdistrictCount": 0,
            "geometry": geom,
        })
        region_map.setdefault(rcode, {"code": rcode, "name": {"th": r_th, "en": r_en}, "provinceCodes": []})
        region_map[rcode]["provinceCodes"].append(code)

    regions_out = [region_map[k] for k in sorted(region_map.keys())]
    bundle = {
        "meta": {
            "countryCode": "BR",
            "name": {"th": "ประเทศบราซิล", "en": "Brazil"},
            "version": "NaturalEarth-BRA-27",
            "provinceCount": len(provinces_out),
            "regionCount": len(regions_out),
            "attribution": "Natural Earth 10m Admin-1 Brazil",
        },
        "regions": regions_out,
        "provinces": provinces_out,
        "cities": [],
    }
    out_path = os.path.join(DATA_DIR, "brazil.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(bundle, f, ensure_ascii=False, separators=(",", ":"))
    kb = os.path.getsize(out_path) / 1024.0
    print(f"Built brazil.json: {len(provinces_out)} units, {len(regions_out)} regions ({kb:.1f} KB)")


def geom_bbox(geom):
    minx, miny = float("inf"), float("inf")
    maxx, maxy = float("-inf"), float("-inf")
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
    for poly in polys:
        for ring in poly:
            for pt in ring:
                if pt[0] < minx:
                    minx = pt[0]
                if pt[0] > maxx:
                    maxx = pt[0]
                if pt[1] < miny:
                    miny = pt[1]
                if pt[1] > maxy:
                    maxy = pt[1]
    return [round(minx, 3), round(miny, 3), round(maxx, 3), round(maxy, 3)]


_PLACES_CACHE = None


def _load_ne_places():
    global _PLACES_CACHE
    if _PLACES_CACHE is not None:
        return _PLACES_CACHE
    src = os.path.join(GEO_DIR, "ne_10m_places.geojson")
    if not os.path.exists(src):
        _PLACES_CACHE = []
        return _PLACES_CACHE
    with open(src, encoding="utf-8") as f:
        _PLACES_CACHE = [ft["properties"] for ft in json.load(f)["features"]]
    return _PLACES_CACHE


def _pt_in_ring(x, y, ring):
    inside = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i][0], ring[i][1]
        xj, yj = ring[j][0], ring[j][1]
        if ((yi > y) != (yj > y)) and (x < (xj - xi) * (y - yi) / ((yj - yi) or 1e-12) + xi):
            inside = not inside
        j = i
    return inside


def _pt_in_geom(x, y, geom):
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
    for poly in polys:
        if poly and _pt_in_ring(x, y, poly[0]):
            if not any(_pt_in_ring(x, y, h) for h in poly[1:]):
                return True
    return False


def build_world():
    src_110 = os.path.join(GEO_DIR, "world_countries_110m.geojson")
    src_50 = os.path.join(GEO_DIR, "world_countries_50m.geojson")
    with open(src_110, encoding="utf-8") as f:
        raw_110 = json.load(f)
    with open(src_50, encoding="utf-8") as f:
        raw_50 = json.load(f)

    places = _load_ne_places()
    ne_cap_by_a3 = {}
    for pr in places:
        if pr.get("adm0cap") == 1 or pr.get("featurecla") in ("Admin-0 capital", "Admin-0 capital alt"):
            a3 = pr.get("adm0_a3")
            if a3 not in ne_cap_by_a3 or (pr.get("featurecla") == "Admin-0 capital" and pr.get("pop_max", 0) > 0):
                ne_cap_by_a3[a3] = [round(pr["longitude"], 4), round(pr["latitude"], 4)]

    ft_50_by_a3 = {}
    for ft in raw_50["features"]:
        a3 = (ft["properties"].get("ADM0_A3") or "").strip()
        if a3 and a3 not in ft_50_by_a3:
            ft_50_by_a3[a3] = ft

    features_110 = [ft for ft in raw_110["features"] if ft["properties"].get("ADM0_A3") != "ATA"]
    base_a3s = {(ft["properties"].get("ADM0_A3") or "").strip() for ft in features_110}
    base_a3s.add("SGP")
    non_un_territories = {"ATF", "CYN", "FLK", "GRL", "KOS", "NCL", "PRI", "SAH", "SOL", "TWN"}
    add_un_microstates = {
        "AND", "ATG", "BHR", "BRB", "COM", "CPV", "DMA", "FSM", "GRD", "KIR",
        "KNA", "LCA", "LIE", "MCO", "MDV", "MHL", "MLT", "MUS", "NRU", "PLW",
        "SMR", "STP", "SYC", "TON", "TUV", "VAT", "VCT", "WSM",
    }
    target_a3s = sorted((base_a3s - non_un_territories) | add_un_microstates)
    assert len(target_a3s) == 195, f"Expected 195 UN countries, got {len(target_a3s)}"

    fallback_110_by_a3 = {(ft["properties"].get("ADM0_A3") or "").strip(): ft for ft in features_110}

    micro_nations = {
        "VAT", "MCO", "NRU", "TUV", "SMR", "LIE", "AND", "MLT", "BHR", "MDV",
        "SYC", "MUS", "STP", "COM", "CPV", "ATG", "BRB", "DMA", "GRD", "KNA",
        "LCA", "VCT", "FSM", "MHL", "PLW", "TON", "WSM", "KIR", "SGP", "LUX", "PSX",
    }
    small_nations = micro_nations | {
        "CYP", "LBN", "ISR", "QAT", "KWT", "BHS", "JAM", "TTO", "BRN",
        "FJI", "VUT", "TWN", "SLV", "BLZ", "PRI", "FLK", "GMB", "LSO", "SWZ",
    }

    def build_entry(a3, force_non_playable=False):
        if a3 not in WORLD_COUNTRIES_TH:
            raise RuntimeError(f"Missing Thai name in WORLD_COUNTRIES_TH for {a3}")
        ft = ft_50_by_a3.get(a3) or fallback_110_by_a3[a3]
        th_name, en_name = WORLD_COUNTRIES_TH[a3]
        cont_en = (ft["properties"].get("CONTINENT") or "Other").strip()
        if a3 == "MDV":
            cont_en = "Asia"
        elif a3 in ("MUS", "SYC"):
            cont_en = "Africa"
        cont_th = CONTINENT_TH.get(cont_en, cont_en)

        if a3 in micro_nations:
            tol = 0.0
            raw_geom = ft["geometry"]
        elif a3 in small_nations:
            tol = 0.008
            raw_geom = _prune_small_polygons(ft["geometry"], 0.0002)
        else:
            tol = 0.028
            raw_geom = _prune_small_polygons(ft["geometry"], 0.004)
        geom = simplify_geom(raw_geom, tol) if tol > 0 else raw_geom
        centroid, area = geom_metrics(geom)
        bbox = geom_bbox(geom)
        playable_code = None if force_non_playable else WORLD_PLAYABLE_MAP.get(a3)

        cap_entry = WORLD_CAPITALS_META.get(a3)
        if not cap_entry:
            raise RuntimeError(f"Missing capital metadata in WORLD_CAPITALS_META for {a3}")
        cap_th, cap_en, cap_aliases, cap_override = cap_entry
        cap_lonlat = cap_override or ne_cap_by_a3.get(a3) or centroid

        return {
            "id": a3,
            "code": a3,
            "playableCode": playable_code,
            "name": {"th": th_name, "en": en_name},
            "continent": {"th": cont_th, "en": cont_en},
            "centroid": centroid,
            "bbox": bbox,
            "areaSqKm": area,
            "capital": {
                "th": cap_th,
                "en": cap_en,
                "lonLat": cap_lonlat,
                "aliases": build_aliases(cap_th, cap_en, [], []) + cap_aliases,
            },
            "geometry": geom,
        }

    countries_out = [build_entry(a3) for a3 in target_a3s]
    countries_out.sort(key=lambda c: (0 if c["playableCode"] else 1, c["name"]["en"]))
    extra_territories = [build_entry("GRL", True), build_entry("TWN", False)]

    bundle = {
        "meta": {
            "version": "NaturalEarth-50m-World-195-UN",
            "totalCount": len(countries_out),
            "playableCount": sum(1 for c in countries_out if c["playableCode"]),
            "comingSoonCount": sum(1 for c in countries_out if not c["playableCode"]),
            "attribution": "Natural Earth 50m/10m Admin-0 Countries & Capitals (193 UN + Vatican + Palestine)",
        },
        "countries": countries_out,
        "extraTerritories": extra_territories,
    }
    out_path = os.path.join(DATA_DIR, "world.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(bundle, f, ensure_ascii=False, separators=(",", ":"))
    kb = os.path.getsize(out_path) / 1024.0
    print(f"Built world.json: {len(countries_out)} countries ({bundle['meta']['playableCount']} playable, {bundle['meta']['comingSoonCount']} coming soon) ({kb:.1f} KB)")


def _prune_small_polygons(geom, min_area_deg2):
    if min_area_deg2 <= 0:
        return geom
    hole_min = max(min_area_deg2 * 2.0, 0.003)

    def clean_poly_holes(poly):
        if not poly or not poly[0]:
            return None
        outer = poly[0]
        outer_area = abs(ring_area_signed(outer))
        holes = [
            h for h in poly[1:]
            if h and len(h) >= 4 and abs(ring_area_signed(h)) >= hole_min and abs(ring_area_signed(h)) < outer_area * 0.9
        ]
        return [outer] + holes

    if geom["type"] == "Polygon":
        cleaned = clean_poly_holes(geom["coordinates"])
        return {"type": "Polygon", "coordinates": cleaned} if cleaned else geom

    if geom["type"] != "MultiPolygon":
        return geom
    polys = geom["coordinates"]
    areas = [abs(ring_area_signed(p[0])) if p and p[0] else 0.0 for p in polys]
    max_a = max(areas) if areas else 0.0
    kept = []
    for p, a in zip(polys, areas):
        if p and p[0] and (a >= min_area_deg2 or a == max_a):
            c = clean_poly_holes(p)
            if c:
                kept.append(c)
    if not kept:
        kept = [polys[0]]
    if len(kept) == 1:
        return {"type": "Polygon", "coordinates": kept[0]}
    return {"type": "MultiPolygon", "coordinates": kept}


def _emit_adm1_bundle(
    src_filename,
    out_filename,
    country_code,
    country_th,
    country_en,
    version,
    attribution,
    key_fn,
    meta_map,
    tol,
    alias_th_prefixes,
    alias_en_prefixes,
    district_type_th,
    district_type_en,
    filter_fn=None,
    min_poly_area=0.0015,
    geom_tx_fn=None,
    adm0_a3=None,
):
    src = os.path.join(GEO_DIR, src_filename)
    with open(src, encoding="utf-8") as f:
        raw = json.load(f)

    a3_places = []
    if adm0_a3:
        a3_places = [pr for pr in _load_ne_places() if pr.get("adm0_a3") == adm0_a3]

    provinces_out = []
    cities_out = []
    region_map = {}

    for ft in raw["features"]:
        if filter_fn and not filter_fn(ft):
            continue
        k = key_fn(ft)
        if k not in meta_map:
            continue
        row = meta_map[k]
        cap_th = cap_en = cap_lonlat = None
        if len(row) == 13:
            code, th_name, en_name, rcode, r_th, r_en, t_th, t_en, motto, extra_aliases, cap_th, cap_en, cap_lonlat = row
        elif len(row) == 12:
            code = k
            th_name, en_name, rcode, r_th, r_en, t_th, t_en, motto, extra_aliases, cap_th, cap_en, cap_lonlat = row
        elif len(row) == 10:
            code, th_name, en_name, rcode, r_th, r_en, t_th, t_en, motto, extra_aliases = row
        else:
            code = k
            th_name, en_name, rcode, r_th, r_en, t_th, t_en, motto, extra_aliases = row

        raw_geom = geom_tx_fn(code, ft["geometry"]) if geom_tx_fn else ft["geometry"]
        pruned = _prune_small_polygons(raw_geom, min_poly_area)
        geom = simplify_geom(pruned, tol)
        # Fallback stride downsampling if an individual ring remained overly dense (>800 pts)
        def downsample_ring(r):
            if len(r) <= 800:
                return [[round(pt[0], 4), round(pt[1], 4)] for pt in r]
            step = max(2, len(r) // 600)
            sampled = r[::step]
            if sampled[0] != sampled[-1]:
                sampled.append(sampled[0])
            return [[round(pt[0], 4), round(pt[1], 4)] for pt in sampled]

        def sanitize_poly(poly):
            if not poly or len(poly[0]) < 4:
                return None
            outer = downsample_ring(poly[0])
            holes = []
            for h in poly[1:]:
                dh = downsample_ring(h)
                if len(set(tuple(pt) for pt in dh)) >= 3 and abs(ring_area_signed(dh)) >= 0.002:
                    holes.append(dh)
            return [outer] + holes

        if geom["type"] == "Polygon":
            sp = sanitize_poly(geom["coordinates"])
            geom = {"type": "Polygon", "coordinates": sp if sp else [downsample_ring(geom["coordinates"][0])]}
        else:
            cleaned_polys = [sp for poly in geom["coordinates"] if (sp := sanitize_poly(poly)) is not None]
            geom = {"type": "MultiPolygon", "coordinates": cleaned_polys}

        centroid, area = geom_metrics(geom)

        provinces_out.append({
            "id": code,
            "code": code,
            "countryCode": country_code,
            "adminLevel": 1,
            "regionCode": rcode,
            "regionName": {"th": r_th, "en": r_en},
            "typeLabel": {"th": t_th, "en": t_en},
            "districtType": {"th": district_type_th, "en": district_type_en},
            "subdistrictType": {"th": "", "en": ""},
            "name": {"th": th_name, "en": en_name},
            "motto": motto,
            "isSpecialAdmin": t_en in (
                "Federal City", "Territory", "Autonomous City", "Country", "City State",
                "Capital City", "Capital Region", "Union Territory", "Federal Territory",
                "Special District", "Special Region", "Special Municipality", "Federal District",
                "Special City", "Special Self-Governing City", "Special Self-Governing Province",
                "Chartered City", "Metropolitan City", "Metropolitan Region", "Special Province",
            ),
            "aliases": build_aliases(th_name, en_name, alias_th_prefixes, alias_en_prefixes) + extra_aliases,
            "centroid": centroid,
            "areaSqKm": area,
            "districtCount": 0,
            "subdistrictCount": 0,
            "geometry": geom,
        })
        if cap_th and cap_en:
            clonlat = cap_lonlat
            if not clonlat and a3_places:
                hits = [
                    pr for pr in a3_places
                    if pr.get("featurecla") in ("Admin-0 capital", "Admin-1 capital", "Admin-1 region capital")
                    and _pt_in_geom(pr["longitude"], pr["latitude"], geom)
                ]
                if not hits:
                    hits = sorted(
                        [pr for pr in a3_places if _pt_in_geom(pr["longitude"], pr["latitude"], geom)],
                        key=lambda x: -x.get("pop_max", 0),
                    )
                if hits:
                    clonlat = [round(hits[0]["longitude"], 4), round(hits[0]["latitude"], 4)]
            clonlat = clonlat or centroid
            cities_out.append({
                "id": f"cap-{code}",
                "countryCode": country_code,
                "parentCode": code,
                "regionCode": rcode,
                "name": {"th": cap_th, "en": cap_en},
                "lonLat": [round(float(clonlat[0]), 4), round(float(clonlat[1]), 4)],
                "isCapital": True,
                "aliases": build_aliases(cap_th, cap_en, [], []) + [
                    f"{cap_en.lower()}, {en_name.lower()}",
                    f"{cap_th}, {th_name}",
                ],
            })
        region_map.setdefault(rcode, {"code": rcode, "name": {"th": r_th, "en": r_en}, "provinceCodes": []})
        region_map[rcode]["provinceCodes"].append(code)

    provinces_out.sort(key=lambda p: p["code"])
    cities_out.sort(key=lambda c: c["parentCode"])
    for r in region_map.values():
        r["provinceCodes"].sort()
    regions_out = [region_map[k] for k in sorted(region_map.keys())]
    bundle = {
        "meta": {
            "countryCode": country_code,
            "name": {"th": country_th, "en": country_en},
            "version": version,
            "provinceCount": len(provinces_out),
            "regionCount": len(regions_out),
            "attribution": attribution,
        },
        "regions": regions_out,
        "provinces": provinces_out,
        "cities": cities_out,
    }
    out_path = os.path.join(DATA_DIR, out_filename)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(bundle, f, ensure_ascii=False, separators=(",", ":"))
    kb = os.path.getsize(out_path) / 1024.0
    print(f"Built {out_filename}: {len(provinces_out)} units, {len(regions_out)} regions ({kb:.1f} KB)")


def build_uk():
    _emit_adm1_bundle(
        src_filename="uk_12regions.geojson",
        out_filename="uk.json",
        country_code="GB",
        country_th="สหราชอาณาจักร (อังกฤษ)",
        country_en="United Kingdom",
        version="ONS-UK-12Regions",
        attribution="ONS / martinjc UK Regions & Nations GeoJSON",
        key_fn=lambda ft: (ft["properties"].get("EER13NM") or ft["properties"].get("NAME") or "").strip(),
        meta_map=UK_REGIONS_META,
        tol=0.016,
        alias_th_prefixes=["ภูมิภาค", "ประเทศ"],
        alias_en_prefixes=["region"],
        district_type_th="เทศมณฑล",
        district_type_en="Counties",
    )


def build_france():
    _emit_adm1_bundle(
        src_filename="fra_regions.geojson",
        out_filename="france.json",
        country_code="FR",
        country_th="ประเทศฝรั่งเศส",
        country_en="France",
        version="IGN-FRA-13Regions",
        attribution="gregoiredavid/france-geojson Metropolitan Regions",
        key_fn=lambda ft: str(ft["properties"]["code"]).strip(),
        meta_map=FRANCE_REGIONS_META,
        tol=0.01,
        alias_th_prefixes=["แคว้น"],
        alias_en_prefixes=["region"],
        district_type_th="จังหวัด",
        district_type_en="Departments",
    )


def build_spain():
    _emit_adm1_bundle(
        src_filename="esp_ccaa.geojson",
        out_filename="spain.json",
        country_code="ES",
        country_th="ประเทศสเปน",
        country_en="Spain",
        version="IGN-ESP-19CCAA",
        attribution="click_that_hood Spain Autonomous Communities",
        key_fn=lambda ft: str(ft["properties"]["cod_ccaa"]).strip(),
        meta_map=SPAIN_COMMUNITIES_META,
        tol=0.016,
        alias_th_prefixes=["แคว้น", "แคว้นปกครองตนเอง"],
        alias_en_prefixes=["community"],
        district_type_th="จังหวัด",
        district_type_en="Provinces",
    )


def build_canada():
    _emit_adm1_bundle(
        src_filename="can_adm1.geojson",
        out_filename="canada.json",
        country_code="CA",
        country_th="ประเทศแคนาดา",
        country_en="Canada",
        version="NaturalEarth-CAN-13",
        attribution="Natural Earth 10m Admin-1 Canada",
        key_fn=lambda ft: str(ft["properties"].get("iso_3166_2") or "").strip(),
        meta_map=CANADA_PROVINCES_META,
        tol=0.03,
        alias_th_prefixes=["รัฐ", "ดินแดน"],
        alias_en_prefixes=["province", "territory"],
        district_type_th="เขต",
        district_type_en="Divisions",
    )


def build_australia():
    _emit_adm1_bundle(
        src_filename="aus_adm1.geojson",
        out_filename="australia.json",
        country_code="AU",
        country_th="ประเทศออสเตรเลีย",
        country_en="Australia",
        version="NaturalEarth-AUS-8",
        attribution="Natural Earth 10m Admin-1 Australia",
        key_fn=lambda ft: str(ft["properties"].get("iso_3166_2") or "").strip(),
        meta_map=AUSTRALIA_STATES_META,
        tol=0.02,
        alias_th_prefixes=["รัฐ", "ดินแดน"],
        alias_en_prefixes=["state", "territory"],
        district_type_th="เขตปกครองท้องถิ่น",
        district_type_en="LGAs",
        filter_fn=lambda ft: ft["properties"].get("name") != "Lord Howe Island",
    )


def build_russia():
    def tx_rus_geom(code, geom):
        if code != "RU-CHU":
            return geom
        def tx_ring(r):
            return [[round(pt[0] + 360.0 if pt[0] < 0 else pt[0], 4), round(pt[1], 4)] for pt in r]
        if geom["type"] == "Polygon":
            return {"type": "Polygon", "coordinates": [tx_ring(r) for r in geom["coordinates"]]}
        return {"type": "MultiPolygon", "coordinates": [[tx_ring(r) for r in poly] for poly in geom["coordinates"]]}

    _emit_adm1_bundle(
        src_filename="rus_adm1.geojson",
        out_filename="russia.json",
        country_code="RU",
        country_th="ประเทศรัสเซีย",
        country_en="Russia",
        version="NaturalEarth-RUS-83",
        attribution="Natural Earth 10m Admin-1 Russia",
        key_fn=lambda ft: str(ft["properties"].get("iso_3166_2") or "").strip(),
        meta_map=RUSSIA_SUBJECTS_META,
        tol=0.035,
        alias_th_prefixes=["แคว้น", "สาธารณรัฐ", "ดินแดน", "เขตปกครองตนเอง"],
        alias_en_prefixes=["oblast", "republic", "krai", "okrug"],
        district_type_th="เขต",
        district_type_en="Districts",
        geom_tx_fn=tx_rus_geom,
    )


def build_argentina():
    _emit_adm1_bundle(
        src_filename="arg_adm1.geojson",
        out_filename="argentina.json",
        country_code="AR",
        country_th="ประเทศอาร์เจนตินา",
        country_en="Argentina",
        version="NaturalEarth-ARG-24",
        attribution="Natural Earth 10m Admin-1 Argentina",
        key_fn=lambda ft: str(ft["properties"].get("iso_3166_2") or "").strip(),
        meta_map=ARGENTINA_META,
        tol=0.018,
        alias_th_prefixes=["มณฑล", "นคร"],
        alias_en_prefixes=["province", "provincia"],
        district_type_th="เขต",
        district_type_en="Departments",
    )


def build_malaysia():
    _emit_adm1_bundle(
        src_filename="mys_adm1.geojson",
        out_filename="malaysia.json",
        country_code="MY",
        country_th="ประเทศมาเลเซีย",
        country_en="Malaysia",
        version="NaturalEarth-MYS-16",
        attribution="Natural Earth 10m Admin-1 Malaysia",
        key_fn=lambda ft: str(ft["properties"].get("iso_3166_2") or "").strip(),
        meta_map=MALAYSIA_META,
        tol=0.012,
        alias_th_prefixes=["รัฐ", "ดินแดนสหพันธ์"],
        alias_en_prefixes=["state", "federal territory"],
        district_type_th="อำเภอ",
        district_type_en="Districts",
    )


def build_cambodia():
    _emit_adm1_bundle(
        src_filename="khm_adm1.geojson",
        out_filename="cambodia.json",
        country_code="KH",
        country_th="ประเทศกัมพูชา",
        country_en="Cambodia",
        version="NaturalEarth-KHM-24",
        attribution="Natural Earth 10m Admin-1 Cambodia",
        key_fn=lambda ft: str(ft["properties"].get("iso_3166_2") or "").strip(),
        meta_map=CAMBODIA_META,
        tol=0.01,
        alias_th_prefixes=["จังหวัด"],
        alias_en_prefixes=["province"],
        district_type_th="อำเภอ",
        district_type_en="Districts",
    )


def build_indonesia():
    _emit_adm1_bundle(
        src_filename="idn_adm1.geojson",
        out_filename="indonesia.json",
        country_code="ID",
        country_th="ประเทศอินโดนีเซีย",
        country_en="Indonesia",
        version="NaturalEarth-IDN-33",
        attribution="Natural Earth 10m Admin-1 Indonesia",
        key_fn=lambda ft: str(ft["properties"].get("iso_3166_2") or "").strip(),
        meta_map=INDONESIA_META,
        tol=0.02,
        alias_th_prefixes=["จังหวัด", "เขตพิเศษ"],
        alias_en_prefixes=["province"],
        district_type_th="อำเภอ/เมือง",
        district_type_en="Regencies",
    )


def build_italy():
    _emit_adm1_bundle(
        src_filename="ita_regions.geojson",
        out_filename="italy.json",
        country_code="IT",
        country_th="ประเทศอิตาลี",
        country_en="Italy",
        version="Openpolis-ITA-20Regions",
        attribution="openpolis / ISTAT Italy 20 Regions GeoJSON",
        key_fn=lambda ft: str(ft["properties"].get("reg_iso_3166_2") or "").strip(),
        meta_map=ITALY_META,
        tol=0.012,
        alias_th_prefixes=["แคว้น"],
        alias_en_prefixes=["region"],
        district_type_th="จังหวัด",
        district_type_en="Provinces",
    )


def build_mexico():
    _emit_adm1_bundle(
        src_filename="mex_adm1.geojson",
        out_filename="mexico.json",
        country_code="MX",
        country_th="ประเทศเม็กซิโก",
        country_en="Mexico",
        version="NaturalEarth-MEX-32",
        attribution="Natural Earth 10m Admin-1 Mexico",
        key_fn=lambda ft: str(ft["properties"].get("iso_3166_2") or "").strip(),
        meta_map=MEXICO_META,
        tol=0.016,
        alias_th_prefixes=["รัฐ"],
        alias_en_prefixes=["state", "estado"],
        district_type_th="เทศบาล",
        district_type_en="Municipalities",
    )


def build_taiwan():
    _emit_adm1_bundle(
        src_filename="twn_adm1.geojson",
        out_filename="taiwan.json",
        country_code="TW",
        country_th="ไต้หวัน",
        country_en="Taiwan",
        version="NaturalEarth-TWN-21",
        attribution="Natural Earth 10m Admin-1 Taiwan",
        key_fn=lambda ft: str(ft["properties"].get("iso_3166_2") or "").strip(),
        meta_map=TAIWAN_META,
        tol=0.006,
        alias_th_prefixes=["นคร", "เทศมณฑล"],
        alias_en_prefixes=["city", "county"],
        district_type_th="เขต/ตำบล",
        district_type_en="Districts",
    )


def build_vietnam():
    _emit_adm1_bundle(
        src_filename="vnm_adm1.geojson",
        out_filename="vietnam.json",
        country_code="VN",
        country_th="ประเทศเวียดนาม",
        country_en="Vietnam",
        version="NaturalEarth-VNM-63",
        attribution="Natural Earth 10m Admin-1 Vietnam",
        key_fn=lambda ft: str(ft["properties"].get("iso_3166_2") or "").strip(),
        meta_map=VIETNAM_META,
        tol=0.01,
        alias_th_prefixes=["จังหวัด", "นคร"],
        alias_en_prefixes=["province", "city"],
        district_type_th="อำเภอ/เขต",
        district_type_en="Districts",
    )


def build_philippines():
    _emit_adm1_bundle(
        src_filename="phl_regions.geojson",
        out_filename="philippines.json",
        country_code="PH",
        country_th="ประเทศฟิลิปปินส์",
        country_en="Philippines",
        version="GeoJSONPH-PHL-17Regions",
        attribution="faeldon / Philippines 17 Regions GeoJSON",
        key_fn=lambda ft: str(ft["properties"].get("REGION") or "").strip(),
        meta_map=PHILIPPINES_META,
        tol=0.015,
        alias_th_prefixes=["ภูมิภาค", "เขต"],
        alias_en_prefixes=["region"],
        district_type_th="จังหวัด",
        district_type_en="Provinces",
    )


def build_germany():
    _emit_adm1_bundle(
        src_filename="deu_adm1.geojson",
        out_filename="germany.json",
        country_code="DE",
        country_th="ประเทศเยอรมนี",
        country_en="Germany",
        version="NaturalEarth-DEU-16",
        attribution="Natural Earth 10m Admin-1 Germany",
        key_fn=lambda ft: str(ft["properties"].get("iso_3166_2") or "").strip(),
        meta_map=GERMANY_META,
        tol=0.012,
        alias_th_prefixes=["รัฐ", "นครรัฐ"],
        alias_en_prefixes=["state", "land"],
        district_type_th="เขต",
        district_type_en="Districts",
    )


def build_india():
    _emit_adm1_bundle(
        src_filename="ind_adm1.geojson",
        out_filename="india.json",
        country_code="IN",
        country_th="ประเทศอินเดีย",
        country_en="India",
        version="NaturalEarth-IND-36",
        attribution="Natural Earth 10m Admin-1 India",
        key_fn=lambda ft: str(ft["properties"].get("iso_3166_2") or "").strip(),
        meta_map=INDIA_META,
        tol=0.018,
        alias_th_prefixes=["รัฐ", "ดินแดนสหภาพ"],
        alias_en_prefixes=["state", "union territory"],
        district_type_th="เขต",
        district_type_en="Districts",
    )


def enrich_existing_capitals():
    places = _load_ne_places()

    def build_city_list(country_code, provs, cap_dict):
        cities = []
        for p in provs:
            code = p["code"]
            if cap_dict is None:
                # Thailand: Bangkok = กรุงเทพมหานคร / Bangkok; others use provincial seat name
                cap_th = "กรุงเทพมหานคร" if code == "10" else f"เมือง{p['name']['th']}"
                cap_en = "Bangkok" if code == "10" else p["name"]["en"]
                extra = [p["name"]["th"], p["name"]["en"]]
                override = None
                if code == "10":
                    override = [100.5018, 13.7563]
                else:
                    hits = [pr for pr in places if pr.get("adm0_a3") == "THA" and pr.get("featurecla") in ("Admin-1 capital", "Admin-0 capital") and _pt_in_geom(pr["longitude"], pr["latitude"], p["geometry"])]
                    if hits:
                        override = [round(hits[0]["longitude"], 4), round(hits[0]["latitude"], 4)]
                lonlat = override or p["centroid"]
            elif country_code == "RU":
                entry = cap_dict[code]
                cap_th, cap_en, override = entry
                extra = []
                if override:
                    lonlat = override
                else:
                    hits = [pr for pr in places if pr.get("adm0_a3") == "RUS" and pr.get("featurecla") in ("Admin-1 capital", "Admin-0 capital", "Admin-1 region capital") and _pt_in_geom(pr["longitude"], pr["latitude"], p["geometry"])]
                    if not hits:
                        hits = sorted([pr for pr in places if pr.get("adm0_a3") == "RUS" and _pt_in_geom(pr["longitude"], pr["latitude"], p["geometry"])], key=lambda x: -x.get("pop_max", 0))
                    lonlat = [round(hits[0]["longitude"], 4), round(hits[0]["latitude"], 4)] if hits else p["centroid"]
            else:
                entry = cap_dict[code]
                cap_th, cap_en, lonlat, extra = entry
            cities.append({
                "id": f"cap-{code}",
                "countryCode": country_code,
                "parentCode": code,
                "regionCode": p["regionCode"],
                "name": {"th": cap_th, "en": cap_en},
                "lonLat": [round(float(lonlat[0]), 4), round(float(lonlat[1]), 4)],
                "isCapital": True,
                "aliases": build_aliases(cap_th, cap_en, [], []) + extra + [
                    f"{cap_en.lower()}, {p['name']['en'].lower()}",
                    f"{cap_th}, {p['name']['th']}",
                ],
            })
        cities.sort(key=lambda c: c["parentCode"])
        return cities

    targets = [
        ("th-provinces.json", "TH", None),
        ("laos.json", "LA", LA_CAPITALS),
        ("myanmar.json", "MM", MM_CAPITALS),
        ("china.json", "CN", CN_CAPITALS),
        ("brazil.json", "BR", BR_CAPITALS),
        ("japan.json", "JP", JP_CAPITALS),
        ("uk.json", "GB", GB_CAPITALS),
        ("france.json", "FR", FR_CAPITALS),
        ("spain.json", "ES", ES_CAPITALS),
        ("canada.json", "CA", CA_CAPITALS),
        ("australia.json", "AU", AU_CAPITALS),
        ("russia.json", "RU", RU_CAPITALS),
    ]
    for fn, cc, cdict in targets:
        path = os.path.join(DATA_DIR, fn)
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        data["cities"] = build_city_list(cc, data["provinces"], cdict)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        print(f"Enriched {fn}: {len(data['cities'])} capitals")


def build_patch10():
    build_argentina()
    build_malaysia()
    build_cambodia()
    build_indonesia()
    build_italy()
    build_mexico()
    build_taiwan()
    build_vietnam()
    build_philippines()
    build_germany()
    build_india()
    enrich_existing_capitals()
    build_world()


def main():
    with open(os.path.join(GEO_DIR, "regions.json"), encoding="utf-8") as f:
        regions_raw = json.load(f)
    with open(os.path.join(GEO_DIR, "provinces.geojson"), encoding="utf-8") as f:
        p_raw = json.load(f)
    with open(os.path.join(GEO_DIR, "districts.geojson"), encoding="utf-8") as f:
        d_raw = json.load(f)
    with open(os.path.join(GEO_DIR, "subdistricts.geojson"), encoding="utf-8") as f:
        s_raw = json.load(f)
    with open(os.path.join(GEO_DIR, "geothai_subdistricts.json"), encoding="utf-8") as f:
        s_meta_raw = json.load(f)

    os.makedirs(DATA_DIR, exist_ok=True)
    os.makedirs(PROV_DIR, exist_ok=True)

    prov_to_region = {}
    regions_out = []
    for r in regions_raw:
        rc = str(r["regionCode"])
        pcodes = [str(c).zfill(2) for c in r["provinceCodes"]]
        reg_obj = {
            "code": rc,
            "name": {
                "th": f"ภาค{r['regionNameTh']}",
                "en": r["regionNameEn"],
            },
            "provinceCodes": pcodes,
        }
        regions_out.append(reg_obj)
        for pc in pcodes:
            prov_to_region[pc] = reg_obj

    d_by_prov = defaultdict(list)
    for ft in d_raw["features"]:
        d_by_prov[ft["properties"]["province_code"]].append(ft)

    s_by_prov = defaultdict(list)
    for ft in s_raw["features"]:
        s_by_prov[ft["properties"]["province_code"]].append(ft)

    s_meta_by_prov = defaultdict(list)
    for item in s_meta_raw:
        s_meta_by_prov[str(item["province_code"])].append(item)

    provinces_out = []
    all_districts_out = []
    all_subdistricts_out = []
    all_subdistrict_shapes_out = []

    for ft in sorted(p_raw["features"], key=lambda x: x["properties"]["code"]):
        pcode = ft["properties"]["code"]
        name_th = ft["properties"]["name_th"].strip()
        name_en = ft["properties"]["name_en"].strip()
        reg = prov_to_region[pcode]
        motto = THAI_PROVINCIAL_MOTTOS[pcode]

        p_geom = simplify_geom(ft["geometry"], 0.0022)
        p_centroid, p_area = geom_metrics(p_geom)

        prov_d_feats = sorted(d_by_prov[pcode], key=lambda x: x["properties"]["code"])
        prov_s_feats = s_by_prov[pcode]
        prov_s_meta = sorted(s_meta_by_prov[pcode], key=lambda x: x["code"])

        sub_by_dist = defaultdict(list)
        for sm in prov_s_meta:
            sub_by_dist[sm["district_code"]].append(sm)

        is_bkk = pcode == "10"
        d_type = {"th": "เขต", "en": "District"} if is_bkk else {"th": "อำเภอ", "en": "Amphoe"}
        s_type = {"th": "แขวง", "en": "Subdistrict"} if is_bkk else {"th": "ตำบล", "en": "Tambon"}
        p_type = (
            {"th": "การปกครองพิเศษ", "en": "Special Admin"}
            if is_bkk
            else {"th": "จังหวัด", "en": "Province"}
        )

        provinces_out.append(
            {
                "id": pcode,
                "code": pcode,
                "countryCode": "TH",
                "adminLevel": 1,
                "regionCode": reg["code"],
                "regionName": reg["name"],
                "typeLabel": p_type,
                "districtType": d_type,
                "subdistrictType": s_type,
                "name": {"th": name_th, "en": name_en},
                "motto": motto,
                "isSpecialAdmin": is_bkk,
                "aliases": build_aliases(name_th, name_en, ["จังหวัด", "จ."], ["province"]),
                "centroid": p_centroid,
                "areaSqKm": p_area,
                "districtCount": len(prov_d_feats),
                "subdistrictCount": len(prov_s_meta),
                "geometry": p_geom,
            }
        )

        dist_lookup = {}
        prov_districts = []
        for dft in prov_d_feats:
            dprops = dft["properties"]
            dcode = dprops["code"]
            raw_dth = dprops["name_th"] or ""
            clean_dth = (
                raw_dth[3:] if raw_dth.startswith("เขต")
                else raw_dth[5:] if raw_dth.startswith("อำเภอ")
                else raw_dth
            )
            clean_den = dprops["name_en"] or ""
            d_geom = simplify_geom(dft["geometry"], 0.0007 if not is_bkk else 0.0002)
            d_centroid, d_area = geom_metrics(d_geom)

            d_obj = {
                "id": dcode,
                "code": dcode,
                "countryCode": "TH",
                "adminLevel": 2,
                "parentId": pcode,
                "regionCode": reg["code"],
                "provinceName": {"th": name_th, "en": name_en},
                "typeLabel": d_type,
                "name": {"th": clean_dth, "en": clean_den},
                "aliases": build_aliases(clean_dth, clean_den, ["เขต", "อำเภอ", "อ."], ["khet", "amphoe", "district"]),
                "centroid": d_centroid,
                "areaSqKm": d_area,
                "subdistrictCount": len(sub_by_dist[dcode]),
                "geometry": d_geom,
            }
            prov_districts.append(d_obj)
            dist_lookup[dcode] = {"th": clean_dth, "en": clean_den}

            nat_geom = simplify_geom(dft["geometry"], 0.004)
            all_districts_out.append({**d_obj, "geometry": nat_geom})

        subdistrict_shapes = []
        code_to_shape = {}
        shape_idx = 0
        for sft in prov_s_feats:
            sprops = sft["properties"]
            codes = sprops.get("codes") or ([sprops["code"]] if sprops.get("code") else [])
            dcode = sprops["district_code"]

            if is_bkk and len(codes) > 1:
                split_map = split_shared_bangkok_geometry(dcode, sft["geometry"])
                for sub_code in codes:
                    sub_geom = split_map.get(sub_code)
                    if not sub_geom:
                        raise RuntimeError(f"Failed splitting {dcode} -> {sub_code}")
                    shape_id = f"shape-{dcode}-{shape_idx:03d}"
                    shape_idx += 1
                    scentroid, sarea = geom_metrics(sub_geom)
                    subdistrict_shapes.append(
                        {
                            "shapeId": shape_id,
                            "districtCode": dcode,
                            "codes": [sub_code],
                            "centroid": scentroid,
                            "areaSqKm": sarea,
                            "geometry": sub_geom,
                        }
                    )
                    all_subdistrict_shapes_out.append(
                        {
                            "shapeId": shape_id,
                            "provinceCode": pcode,
                            "regionCode": reg["code"],
                            "districtCode": dcode,
                            "codes": [sub_code],
                            "centroid": scentroid,
                            "areaSqKm": sarea,
                            "geometry": simplify_geom(sub_geom, 0.0045),
                        }
                    )
                    code_to_shape[sub_code] = shape_id
            else:
                shape_id = f"shape-{dcode}-{shape_idx:03d}"
                shape_idx += 1
                s_geom = simplify_geom(sft["geometry"], 0.0006 if not is_bkk else 0.0001)
                scentroid, sarea = geom_metrics(s_geom)
                subdistrict_shapes.append(
                    {
                        "shapeId": shape_id,
                        "districtCode": dcode,
                        "codes": codes,
                        "centroid": scentroid,
                        "areaSqKm": sarea,
                        "geometry": s_geom,
                    }
                )
                all_subdistrict_shapes_out.append(
                    {
                        "shapeId": shape_id,
                        "provinceCode": pcode,
                        "regionCode": reg["code"],
                        "districtCode": dcode,
                        "codes": codes,
                        "centroid": scentroid,
                        "areaSqKm": sarea,
                        "geometry": simplify_geom(sft["geometry"], 0.0045),
                    }
                )
                for c in codes:
                    code_to_shape[c] = shape_id

        subdistricts = []
        for sm in prov_s_meta:
            scode = sm["code"]
            clean_sth = sm["name_th"].strip()
            clean_sen = sm["name_en"].strip()
            s_obj = {
                "id": scode,
                "code": scode,
                "countryCode": "TH",
                "adminLevel": 3,
                "districtCode": sm["district_code"],
                "typeLabel": s_type,
                "name": {"th": clean_sth, "en": clean_sen},
                "aliases": build_aliases(clean_sth, clean_sen, ["แขวง", "ตำบล", "ต."], ["khwaeng", "tambon", "subdistrict"]),
                "postalCodes": sm.get("postal_codes", []),
                "shapeId": code_to_shape[scode],
            }
            subdistricts.append(s_obj)
            all_subdistricts_out.append(
                {
                    **s_obj,
                    "provinceCode": pcode,
                    "regionCode": reg["code"],
                    "provinceName": {"th": name_th, "en": name_en},
                    "districtName": dist_lookup.get(sm["district_code"], {"th": "", "en": ""}),
                }
            )

        prov_bundle = {
            "meta": {
                "countryCode": "TH",
                "provinceCode": pcode,
                "regionCode": reg["code"],
                "regionName": reg["name"],
                "name": {"th": name_th, "en": name_en},
                "motto": motto,
                "isSpecialAdmin": is_bkk,
                "districtType": d_type,
                "subdistrictType": s_type,
                "version": "2026.12.7",
                "districtCount": len(prov_districts),
                "subdistrictCount": len(subdistricts),
                "subdistrictShapeCount": len(subdistrict_shapes),
                "attribution": "GeoThai (OCHA COD-AB / Royal Thai Survey Department & DOPA)",
            },
            "districts": prov_districts,
            "subdistricts": subdistricts,
            "subdistrictShapes": subdistrict_shapes,
        }

        with open(os.path.join(PROV_DIR, f"th-{pcode}.json"), "w", encoding="utf-8") as f:
            json.dump(prov_bundle, f, ensure_ascii=False, separators=(",", ":"))

    th_provinces_bundle = {
        "meta": {
            "countryCode": "TH",
            "name": {"th": "ประเทศไทย", "en": "Thailand"},
            "version": "2026.12.7",
            "provinceCount": len(provinces_out),
            "regionCount": len(regions_out),
            "attribution": "GeoThai (OCHA COD-AB / Royal Thai Survey Department & DOPA)",
        },
        "regions": regions_out,
        "provinces": provinces_out,
        "cities": format_cities(TH_MAJOR_CITIES, "TH"),
    }

    with open(os.path.join(DATA_DIR, "th-provinces.json"), "w", encoding="utf-8") as f:
        json.dump(th_provinces_bundle, f, ensure_ascii=False, separators=(",", ":"))

    all_districts_bundle = {
        "meta": {
            "countryCode": "TH",
            "name": {"th": "ประเทศไทย (อำเภอ / เขตทั้งหมด)", "en": "Thailand (All Districts)"},
            "provinceCount": len(provinces_out),
            "districtCount": len(all_districts_out),
        },
        "districts": all_districts_out,
    }
    with open(os.path.join(DATA_DIR, "th-all-districts.json"), "w", encoding="utf-8") as f:
        json.dump(all_districts_bundle, f, ensure_ascii=False, separators=(",", ":"))

    all_subdistricts_bundle = {
        "meta": {
            "countryCode": "TH",
            "name": {"th": "ประเทศไทย (ตำบล / แขวงทั้งหมด)", "en": "Thailand (All Subdistricts)"},
            "provinceCount": len(provinces_out),
            "subdistrictCount": len(all_subdistricts_out),
            "shapeCount": len(all_subdistrict_shapes_out),
        },
        "subdistricts": all_subdistricts_out,
        "shapes": all_subdistrict_shapes_out,
    }
    with open(os.path.join(DATA_DIR, "th-all-subdistricts.json"), "w", encoding="utf-8") as f:
        json.dump(all_subdistricts_bundle, f, ensure_ascii=False, separators=(",", ":"))

    central_legacy = os.path.join(DATA_DIR, "th-central-districts.json")
    if os.path.exists(central_legacy):
        os.remove(central_legacy)

    p_kb = os.path.getsize(os.path.join(DATA_DIR, "th-provinces.json")) / 1024.0
    d_kb = os.path.getsize(os.path.join(DATA_DIR, "th-all-districts.json")) / 1024.0
    s_kb = os.path.getsize(os.path.join(DATA_DIR, "th-all-subdistricts.json")) / 1024.0
    print(f"Built th-provinces.json: {len(provinces_out)} units ({p_kb:.1f} KB)")
    print(f"Built th-all-districts.json: {len(all_districts_out)} districts ({d_kb:.1f} KB)")
    print(f"Built th-all-subdistricts.json: {len(all_subdistricts_out)} subdistricts ({s_kb:.1f} KB)")

    build_laos()
    build_myanmar()
    build_china()
    build_brazil()
    build_usa()
    build_japan()
    build_uk()
    build_france()
    build_spain()
    build_canada()
    build_australia()
    build_russia()
    build_patch10()
    build_patch11()


def _filter_remote_polys(geom, keep_poly_fn):
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
    kept = [p for p in polys if p and p[0] and keep_poly_fn(p[0])]
    if not kept:
        kept = [polys[0]]
    if len(kept) == 1:
        return {"type": "Polygon", "coordinates": kept[0]}
    return {"type": "MultiPolygon", "coordinates": kept}


def build_patch11():
    def tx_zaf(code, geom):
        if code != "ZA-WC":
            return geom
        # Exclude sub-Antarctic Prince Edward & Marion Islands far south of mainland South Africa
        return _filter_remote_polys(geom, lambda ring: max(pt[1] for pt in ring) > -37.0)

    def tx_chl(code, geom):
        if code != "CL-VS":
            return geom
        # Exclude distant Rapa Nui / Juan Fernández mid-Pacific islands so continental Chile frames crisply
        return _filter_remote_polys(geom, lambda ring: max(pt[0] for pt in ring) > -75.0)

    specs = [
        ("egy_adm1.geojson", "egypt.json", "EG", "EGY", "ประเทศอียิปต์", "Egypt", "NaturalEarth-EGY-27", "Natural Earth 10m Admin-1 Egypt", EGYPT_META, 0.012, ["เขตผู้ว่าการ"], ["governorate"], "เขต", "Districts", None),
        ("zaf_adm1.geojson", "south_africa.json", "ZA", "ZAF", "ประเทศแอฟริกาใต้", "South Africa", "NaturalEarth-ZAF-9", "Natural Earth 10m Admin-1 South Africa", SOUTH_AFRICA_META, 0.018, ["มณฑล", "จังหวัด"], ["province"], "เทศบาล", "Districts", tx_zaf),
        ("nga_adm1.geojson", "nigeria.json", "NG", "NGA", "ประเทศไนจีเรีย", "Nigeria", "NaturalEarth-NGA-37", "Natural Earth 10m Admin-1 Nigeria", NIGERIA_META, 0.014, ["รัฐ"], ["state"], "เขตปกครองท้องถิ่น", "LGAs", None),
        ("dza_adm1.geojson", "algeria.json", "DZ", "DZA", "ประเทศแอลจีเรีย", "Algeria", "NaturalEarth-DZA-48", "Natural Earth 10m Admin-1 Algeria", ALGERIA_META, 0.018, ["จังหวัด", "วิลายา"], ["province", "wilaya"], "เขต", "Districts", None),
        ("eth_adm1.geojson", "ethiopia.json", "ET", "ETH", "ประเทศเอธิโอเปีย", "Ethiopia", "NaturalEarth-ETH-11", "Natural Earth 10m Admin-1 Ethiopia", ETHIOPIA_META, 0.016, ["รัฐ", "นคร"], ["region", "state"], "โซน", "Zones", None),
        ("tza_adm1.geojson", "tanzania.json", "TZ", "TZA", "ประเทศแทนซาเนีย", "Tanzania", "NaturalEarth-TZA-30", "Natural Earth 10m Admin-1 Tanzania", TANZANIA_META, 0.014, ["เขต", "แคว้น"], ["region"], "อำเภอ", "Districts", None),
        ("sen_adm1.geojson", "senegal.json", "SN", "SEN", "ประเทศเซเนกัล", "Senegal", "NaturalEarth-SEN-14", "Natural Earth 10m Admin-1 Senegal", SENEGAL_META, 0.01, ["แคว้น"], ["region"], "จังหวัด", "Departments", None),
        ("zmb_adm1.geojson", "zambia.json", "ZM", "ZMB", "ประเทศแซมเบีย", "Zambia", "NaturalEarth-ZMB-10", "Natural Earth 10m Admin-1 Zambia", ZAMBIA_META, 0.016, ["มณฑล"], ["province"], "อำเภอ", "Districts", None),
        ("kor_adm1.geojson", "south_korea.json", "KR", "KOR", "ประเทศเกาหลีใต้", "South Korea", "NaturalEarth-KOR-17", "Natural Earth 10m Admin-1 South Korea", SOUTH_KOREA_META, 0.008, ["จังหวัด", "มหานคร", "นคร"], ["province", "city"], "เขต / อำเภอ", "Districts", None),
        ("sau_adm1.geojson", "saudi_arabia.json", "SA", "SAU", "ประเทศซาอุดีอาระเบีย", "Saudi Arabia", "NaturalEarth-SAU-13", "Natural Earth 10m Admin-1 Saudi Arabia", SAUDI_ARABIA_META, 0.02, ["แคว้น"], ["region", "province"], "เขตผู้ว่าการ", "Governorates", None),
        ("pol_adm1.geojson", "poland.json", "PL", "POL", "ประเทศโปแลนด์", "Poland", "NaturalEarth-POL-16", "Natural Earth 10m Admin-1 Poland", POLAND_META, 0.012, ["จังหวัด", "แคว้น"], ["voivodeship", "province"], "เทศมณฑล", "Powiats", None),
        ("chl_adm1.geojson", "chile.json", "CL", "CHL", "ประเทศชิลี", "Chile", "NaturalEarth-CHL-16", "Natural Earth 10m Admin-1 Chile", CHILE_META, 0.018, ["แคว้น"], ["region"], "จังหวัด", "Provinces", tx_chl),
    ]

    for (src_fn, out_fn, cc, a3, c_th, c_en, ver, attr, meta, tol, p_th, p_en, d_th, d_en, tx_fn) in specs:
        _emit_adm1_bundle(
            src_filename=src_fn,
            out_filename=out_fn,
            country_code=cc,
            country_th=c_th,
            country_en=c_en,
            version=ver,
            attribution=attr,
            key_fn=lambda ft: str(ft["properties"].get("iso_3166_2") or "").strip(),
            meta_map=meta,
            tol=tol,
            alias_th_prefixes=p_th,
            alias_en_prefixes=p_en,
            district_type_th=d_th,
            district_type_en=d_en,
            geom_tx_fn=tx_fn,
            adm0_a3=a3,
        )
    build_world()


if __name__ == "__main__":
    import sys
    if "--patch11" in sys.argv:
        build_patch11()
    else:
        main()
