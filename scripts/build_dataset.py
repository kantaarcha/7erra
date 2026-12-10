#!/usr/bin/env python3
"""
Build complete Terraguessr Thailand dataset:
- src/data/th-provinces.json: All 77 provinces, 6 official regions, and 13 major rivers
- src/data/th-central-districts.json: All 232 districts across the 22 Central region provinces
- src/data/provinces/th-XX.json: Complete district + subdistrict (1:1 shapes) for all 77 provinces
"""

import json
import math
import os
from collections import defaultdict

GEO_DIR = os.environ.get(
    "GEO_SRC_DIR",
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/8787e0d9-0703-4fe5-9c9e-4145af96b9ec/scratch/geo",
)
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT_DIR, "src", "data")
PROV_DIR = os.path.join(DATA_DIR, "provinces")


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


def dp_simplify_ring(ring, tol):
    """Douglas-Peucker simplification preserving closed rings."""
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
        proj_x = a[0] + t * dx
        proj_y = a[1] + t * dy
        return math.hypot(pt[0] - proj_x, pt[1] - proj_y)

    # Split closed ring at farthest point from pts[0]
    far_idx = max(range(1, len(pts)), key=lambda i: (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2)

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
        ("saraburi", "saraburi"),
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


def major_rivers_lineup():
    """Lineup of 13 major rivers across Thailand with accurate WGS84 coordinates."""
    return [
        {
            "id": "chao-phraya",
            "name": {"th": "แม่น้ำเจ้าพระยา", "en": "Chao Phraya River"},
            "region": "Central",
            "coordinates": [
                [100.135, 15.702], [100.125, 15.565], [100.105, 15.385],
                [100.122, 15.185], [100.288, 15.015], [100.402, 14.892],
                [100.452, 14.595], [100.515, 14.435], [100.558, 14.345],
                [100.535, 14.165], [100.525, 14.015], [100.482, 13.865],
                [100.516, 13.812], [100.491, 13.758], [100.509, 13.726],
                [100.524, 13.688], [100.562, 13.698], [100.594, 13.658],
                [100.588, 13.595], [100.592, 13.539],
            ],
        },
        {
            "id": "ping",
            "name": {"th": "แม่น้ำปิง", "en": "Ping River"},
            "region": "North / Central",
            "coordinates": [
                [98.972, 19.355], [99.005, 19.010], [99.002, 18.788],
                [98.958, 18.555], [98.775, 18.310], [98.615, 18.180],
                [98.965, 17.640], [99.020, 17.240], [99.124, 16.882],
                [99.320, 16.645], [99.528, 16.480], [99.835, 16.095],
                [100.135, 15.702],
            ],
        },
        {
            "id": "wang",
            "name": {"th": "แม่น้ำวัง", "en": "Wang River"},
            "region": "North",
            "coordinates": [
                [99.620, 19.145], [99.585, 18.710], [99.495, 18.290],
                [99.365, 17.950], [99.222, 17.610], [99.068, 17.040],
            ],
        },
        {
            "id": "yom",
            "name": {"th": "แม่น้ำยม", "en": "Yom River"},
            "region": "North / Central",
            "coordinates": [
                [100.285, 19.145], [100.170, 18.620], [100.140, 18.145],
                [99.910, 17.805], [99.765, 17.520], [99.825, 17.015],
                [100.105, 16.745], [100.245, 16.385], [100.295, 15.885],
            ],
        },
        {
            "id": "nan",
            "name": {"th": "แม่น้ำน่าน", "en": "Nan River"},
            "region": "North / Central",
            "coordinates": [
                [100.920, 19.170], [100.775, 18.780], [100.715, 18.350],
                [100.465, 17.890], [100.105, 17.620], [100.262, 16.820],
                [100.348, 16.440], [100.415, 16.195], [100.295, 15.885],
                [100.135, 15.702],
            ],
        },
        {
            "id": "pa-sak",
            "name": {"th": "แม่น้ำป่าสัก", "en": "Pa Sak River"},
            "region": "Central",
            "coordinates": [
                [101.225, 16.885], [101.160, 16.420], [101.085, 15.980],
                [101.110, 15.660], [101.080, 15.180], [101.075, 14.845],
                [100.915, 14.530], [100.725, 14.550], [100.582, 14.345],
            ],
        },
        {
            "id": "tha-chin",
            "name": {"th": "แม่น้ำท่าจีน", "en": "Tha Chin River"},
            "region": "Central",
            "coordinates": [
                [100.122, 15.185], [100.065, 14.960], [100.095, 14.850],
                [100.120, 14.470], [100.135, 14.180], [100.165, 14.020],
                [100.195, 13.800], [100.225, 13.715], [100.275, 13.525],
            ],
        },
        {
            "id": "mae-klong",
            "name": {"th": "แม่น้ำแม่กลอง", "en": "Mae Klong River"},
            "region": "West / Central",
            "coordinates": [
                [99.530, 14.022], [99.760, 13.900], [99.875, 13.815],
                [99.825, 13.540], [99.955, 13.430], [100.005, 13.390],
            ],
        },
        {
            "id": "bang-pakong",
            "name": {"th": "แม่น้ำบางปะกง", "en": "Bang Pakong River"},
            "region": "East",
            "coordinates": [
                [101.720, 13.980], [101.370, 14.050], [101.210, 13.920],
                [101.135, 13.760], [101.070, 13.688], [100.975, 13.470],
            ],
        },
        {
            "id": "mun",
            "name": {"th": "แม่น้ำมูล", "en": "Mun River"},
            "region": "Northeast",
            "coordinates": [
                [102.250, 14.520], [102.495, 15.220], [102.980, 15.270],
                [103.290, 15.300], [103.750, 15.330], [104.150, 15.340],
                [104.700, 15.180], [104.865, 15.225], [105.502, 15.320],
            ],
        },
        {
            "id": "chi",
            "name": {"th": "แม่น้ำชี", "en": "Chi River"},
            "region": "Northeast",
            "coordinates": [
                [101.810, 16.080], [102.540, 16.140], [102.880, 16.360],
                [103.300, 16.210], [103.680, 16.110], [103.940, 16.010],
                [104.145, 15.790], [104.480, 15.460], [104.700, 15.180],
            ],
        },
        {
            "id": "mekong",
            "name": {"th": "แม่น้ำโขง", "en": "Mekong River"},
            "region": "North / Northeast",
            "coordinates": [
                [100.090, 20.275], [100.415, 20.260], [100.550, 20.120],
                [101.360, 18.080], [101.660, 17.905], [102.350, 18.025],
                [102.745, 17.880], [103.160, 18.230], [103.650, 18.360],
                [104.150, 18.240], [104.790, 17.410], [104.730, 16.545],
                [105.010, 16.210], [105.220, 16.040], [105.502, 15.320],
            ],
        },
        {
            "id": "tapi",
            "name": {"th": "แม่น้ำตาปี", "en": "Tapi River"},
            "region": "South",
            "coordinates": [
                [99.500, 8.420], [99.255, 8.565], [99.185, 8.880],
                [99.230, 9.115], [99.355, 9.185],
            ],
        },
    ]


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

    # Map provinceCode -> region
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

    # Group raw districts & subdistricts by province
    d_by_prov = defaultdict(list)
    for ft in d_raw["features"]:
        d_by_prov[ft["properties"]["province_code"]].append(ft)

    s_by_prov = defaultdict(list)
    for ft in s_raw["features"]:
        s_by_prov[ft["properties"]["province_code"]].append(ft)

    s_meta_by_prov = defaultdict(list)
    for item in s_meta_raw:
        s_meta_by_prov[str(item["province_code"])].append(item)

    bkk_inner_codes = {
        "1001", "1002", "1004", "1007", "1008", "1013", "1014",
        "1015", "1016", "1017", "1018", "1026", "1028", "1037",
    }

    provinces_out = []
    central_districts_out = []

    for ft in sorted(p_raw["features"], key=lambda x: x["properties"]["code"]):
        pcode = ft["properties"]["code"]
        name_th = ft["properties"]["name_th"].strip()
        name_en = ft["properties"]["name_en"].strip()
        reg = prov_to_region[pcode]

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

        provinces_out.append(
            {
                "id": pcode,
                "code": pcode,
                "countryCode": "TH",
                "adminLevel": 1,
                "regionCode": reg["code"],
                "regionName": reg["name"],
                "typeLabel": {"th": "จังหวัด", "en": "Province"},
                "districtType": d_type,
                "subdistrictType": s_type,
                "name": {"th": name_th, "en": name_en},
                "aliases": build_aliases(name_th, name_en, ["จังหวัด", "จ."], ["province"]),
                "centroid": p_centroid,
                "areaSqKm": p_area,
                "districtCount": len(prov_d_feats),
                "subdistrictCount": len(prov_s_meta),
                "geometry": p_geom,
            }
        )

        # Build districts for this province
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
                "provinceName": {"th": name_th, "en": name_en},
                "typeLabel": d_type,
                "name": {"th": clean_dth, "en": clean_den},
                "aliases": build_aliases(clean_dth, clean_den, ["เขต", "อำเภอ", "อ."], ["khet", "amphoe", "district"]),
                "centroid": d_centroid,
                "areaSqKm": d_area,
                "isInnerCore": (
                    (dcode in bkk_inner_codes or d_area < 12.0) if is_bkk
                    else (dcode.endswith("01") or d_area < 80.0)
                ),
                "subdistrictCount": len(sub_by_dist[dcode]),
                "geometry": d_geom,
            }
            prov_districts.append(d_obj)

            if reg["code"] == "2":
                # Lighter geometry for regional 232-district Central view
                c_geom = simplify_geom(dft["geometry"], 0.0018)
                central_districts_out.append({**d_obj, "geometry": c_geom})

        # Build subdistrict shapes & items (splitting Bangkok's 7 shared shapes)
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
                for c in codes:
                    code_to_shape[c] = shape_id

        subdistricts = []
        for sm in prov_s_meta:
            scode = sm["code"]
            clean_sth = sm["name_th"].strip()
            clean_sen = sm["name_en"].strip()
            subdistricts.append(
                {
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
            )

        prov_bundle = {
            "meta": {
                "countryCode": "TH",
                "provinceCode": pcode,
                "regionCode": reg["code"],
                "regionName": reg["name"],
                "name": {"th": name_th, "en": name_en},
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
        "rivers": major_rivers_lineup(),
    }

    with open(os.path.join(DATA_DIR, "th-provinces.json"), "w", encoding="utf-8") as f:
        json.dump(th_provinces_bundle, f, ensure_ascii=False, separators=(",", ":"))

    central_bundle = {
        "meta": {
            "regionCode": "2",
            "name": {"th": "ภาคกลาง", "en": "Central Thailand"},
            "provinceCount": 22,
            "districtCount": len(central_districts_out),
        },
        "districts": central_districts_out,
    }
    with open(os.path.join(DATA_DIR, "th-central-districts.json"), "w", encoding="utf-8") as f:
        json.dump(central_bundle, f, ensure_ascii=False, separators=(",", ":"))

    # Remove old th-10.json / th-11.json in src/data root if present
    for old_f in ["th-10.json", "th-11.json"]:
        op = os.path.join(DATA_DIR, old_f)
        if os.path.exists(op):
            os.remove(op)

    p_kb = os.path.getsize(os.path.join(DATA_DIR, "th-provinces.json")) / 1024.0
    c_kb = os.path.getsize(os.path.join(DATA_DIR, "th-central-districts.json")) / 1024.0
    print(f"Built th-provinces.json: {len(provinces_out)} provinces, {len(regions_out)} regions, {len(major_rivers_lineup())} rivers ({p_kb:.1f} KB)")
    print(f"Built th-central-districts.json: {len(central_districts_out)} Central districts ({c_kb:.1f} KB)")
    print(f"Built {len(provinces_out)} individual province bundles in {PROV_DIR}")


if __name__ == "__main__":
    main()
