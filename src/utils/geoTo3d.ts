import * as THREE from 'three';
import type { CountryCode, GeoPolygonGeometry } from '../types/geo';

interface ProjectionSpec {
  originLon: number;
  originLat: number;
  cosLat: number;
  scale: number;
}

const WORLD_SPEC: ProjectionSpec = {
  originLon: 12,
  originLat: 15,
  cosLat: 1,
  scale: 12,
};

export function projectLonLat(
  lon: number,
  lat: number,
  _country: CountryCode = 'WORLD',
): [number, number] {
  const x = (lon - WORLD_SPEC.originLon) * WORLD_SPEC.cosLat * WORLD_SPEC.scale;
  const y = (lat - WORLD_SPEC.originLat) * WORLD_SPEC.scale;
  return [x, y];
}

export function worldToLonLat(wx: number, wz: number): [number, number] {
  const lon = wx / (WORLD_SPEC.cosLat * WORLD_SPEC.scale) + WORLD_SPEC.originLon;
  const lat = -wz / WORLD_SPEC.scale + WORLD_SPEC.originLat;
  return [lon, lat];
}

function pointInRing(lon: number, lat: number, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function pointInGeoPolygon(
  lon: number,
  lat: number,
  geometry: GeoPolygonGeometry,
): boolean {
  const polys =
    geometry.type === 'Polygon'
      ? [geometry.coordinates as number[][][]]
      : (geometry.coordinates as number[][][][]);
  for (const poly of polys) {
    if (!poly.length || !pointInRing(lon, lat, poly[0])) continue;
    let inHole = false;
    for (let h = 1; h < poly.length; h++) {
      if (pointInRing(lon, lat, poly[h])) {
        inHole = true;
        break;
      }
    }
    if (!inHole) return true;
  }
  return false;
}

export function projectToWorld(
  lon: number,
  lat: number,
  yHeight = 0,
  country: CountryCode = 'WORLD',
): [number, number, number] {
  const [x, y] = projectLonLat(lon, lat, country);
  return [x, yHeight, -y];
}

export function buildShapesFromGeometry(
  geometry: GeoPolygonGeometry,
  country: CountryCode = 'TH',
): THREE.Shape[] {
  const polygons =
    geometry.type === 'Polygon'
      ? [geometry.coordinates as number[][][]]
      : (geometry.coordinates as number[][][][]);

  const shapes: THREE.Shape[] = [];

  for (const poly of polygons) {
    if (!poly.length || poly[0].length < 3) continue;

    const outer = poly[0];
    const shape = new THREE.Shape();
    outer.forEach((pt, idx) => {
      const [x, y] = projectLonLat(pt[0], pt[1], country);
      if (idx === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
    shape.closePath();

    for (let h = 1; h < poly.length; h++) {
      const holeRing = poly[h];
      if (holeRing.length < 3) continue;
      const holePts: THREE.Vector2[] = [];
      for (const pt of holeRing) {
        const [x, y] = projectLonLat(pt[0], pt[1], country);
        holePts.push(new THREE.Vector2(x, y));
      }
      if (Math.abs(THREE.ShapeUtils.area(holePts)) < 1e-4) continue;
      const holePath = new THREE.Path();
      holePts.forEach((p, idx) => {
        if (idx === 0) holePath.moveTo(p.x, p.y);
        else holePath.lineTo(p.x, p.y);
      });
      holePath.closePath();
      shape.holes.push(holePath);
    }

    shapes.push(shape);
  }

  return shapes;
}

export function buildExtrudedGeo(
  geometry: GeoPolygonGeometry,
  country: CountryCode = 'TH',
): {
  extrudeGeometry: THREE.ExtrudeGeometry;
  borderGeometry: THREE.BufferGeometry;
} {
  const shapes = buildShapesFromGeometry(geometry, country);
  let extrudeGeometry: THREE.ExtrudeGeometry;
  try {
    extrudeGeometry = new THREE.ExtrudeGeometry(shapes, {
      depth: 1,
      bevelEnabled: false,
      curveSegments: 1,
    });
  } catch {
    for (const s of shapes) s.holes = [];
    extrudeGeometry = new THREE.ExtrudeGeometry(shapes, {
      depth: 1,
      bevelEnabled: false,
      curveSegments: 1,
    });
  }

  const positions: number[] = [];
  const lowPositions: number[] = [];
  const polygons =
    geometry.type === 'Polygon'
      ? [geometry.coordinates as number[][][]]
      : (geometry.coordinates as number[][][][]);

  for (const poly of polygons) {
    for (let rIdx = 0; rIdx < poly.length; rIdx++) {
      const ring = poly[rIdx];
      let lastX = 0;
      let lastY = 0;
      for (let i = 0; i < ring.length - 1; i++) {
        const [x1, y1] = projectLonLat(ring[i][0], ring[i][1], country);
        const [x2, y2] = projectLonLat(ring[i + 1][0], ring[i + 1][1], country);
        positions.push(x1, y1, 1.007, x2, y2, 1.007);

        if (rIdx === 0) {
          if (i === 0) {
            lastX = x1;
            lastY = y1;
          }
          if (i === ring.length - 2 || Math.hypot(x2 - lastX, y2 - lastY) >= 0.45) {
            lowPositions.push(lastX, lastY, 1.007, x2, y2, 1.007);
            lastX = x2;
            lastY = y2;
          }
        }
      }
    }
  }

  const borderGeometry = new THREE.BufferGeometry();
  borderGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  );
  borderGeometry.userData.lowPositions = lowPositions;

  return { extrudeGeometry, borderGeometry };
}

export function buildLowBorderFromExtruded(borderGeometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const arr = borderGeometry.userData.lowPositions as number[] | undefined;
  const lowGeo = new THREE.BufferGeometry();
  if (arr && arr.length > 0) {
    lowGeo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  } else {
    lowGeo.setAttribute('position', new THREE.Float32BufferAttribute([], 3));
  }
  return lowGeo;
}

export function computeWorldBounds(
  geometries: GeoPolygonGeometry[],
  country: CountryCode = 'TH',
): {
  center: [number, number, number];
  span: number;
} {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (const geom of geometries) {
    const polygons =
      geom.type === 'Polygon'
        ? [geom.coordinates as number[][][]]
        : (geom.coordinates as number[][][][]);
    for (const poly of polygons) {
      for (const ring of poly) {
        for (const pt of ring) {
          const [wx, , wz] = projectToWorld(pt[0], pt[1], 0, country);
          if (wx < minX) minX = wx;
          if (wx > maxX) maxX = wx;
          if (wz < minZ) minZ = wz;
          if (wz > maxZ) maxZ = wz;
        }
      }
    }
  }

  if (!Number.isFinite(minX)) {
    return { center: [0, 0, 0], span: 20 };
  }

  const cx = (minX + maxX) / 2;
  const cz = (minZ + maxZ) / 2;
  const span = Math.max(maxX - minX, maxZ - minZ, 1.4);
  return { center: [cx, 0, cz], span };
}

export function cameraForBounds(
  center: [number, number, number],
  span: number,
  topDown: boolean,
): {
  target: [number, number, number];
  position: [number, number, number];
  span: number;
} {
  const [cx, , cz] = center;
  const dist = Math.max(span * 0.98, 2.2);
  if (topDown) {
    return {
      target: [cx, span * 0.015, cz],
      position: [cx, dist * 1.18, cz + dist * 0.04],
      span,
    };
  }
  return {
    target: [cx, span * 0.015, cz],
    position: [cx, dist * 0.88, cz + dist * 0.7],
    span,
  };
}

// ============================================================================
// Procedural Cartographic Micro-Texture (Crisp Matte Surface Clarity)
// ============================================================================
let cachedCartoTex: THREE.CanvasTexture | null = null;
export function getCartoTexture(): THREE.CanvasTexture | null {
  if (cachedCartoTex) return cachedCartoTex;
  if (typeof document === 'undefined') return null;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, size, size);

  // Subtle topographic stipple & cartographic hairlines
  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const n = ((x * 37 + y * 91) % 17) / 17;
      const v = Math.round(236 + n * 18);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 4, 4);
    }
  }
  ctx.strokeStyle = 'rgba(203,213,225,0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size, 0);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, size);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(0.06, 0.06);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedCartoTex = tex;
  return tex;
}

// ============================================================================
// 3D Spherical Globe Projection & Curved Mesh Builders
// ============================================================================
export const GLOBE_RADIUS = 220;

export function lonLatToSphere(
  lon: number,
  lat: number,
  radius: number = GLOBE_RADIUS,
): [number, number, number] {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  const sinPhi = Math.sin(phi);
  return [
    -radius * sinPhi * Math.cos(theta),
    radius * Math.cos(phi),
    radius * sinPhi * Math.sin(theta),
  ];
}

export function cameraForGlobeTarget(
  lon: number,
  lat: number,
  distance: number = 540,
): {
  target: [number, number, number];
  position: [number, number, number];
  span: number;
} {
  const [px, py, pz] = lonLatToSphere(lon, lat, distance);
  return {
    target: [0, 0, 0],
    position: [px, py, pz],
    span: distance * 0.9,
  };
}

export function cameraForGlobeOverview(): {
  target: [number, number, number];
  position: [number, number, number];
  span: number;
} {
  // Center on Afro-Eurasia / Southeast Asia (lon 96E, lat 18N)
  return cameraForGlobeTarget(96, 18, 600);
}

function subdivideRingLonLat(ring: number[][], maxStepDeg: number): number[][] {
  if (ring.length < 2) return ring;
  const out: number[][] = [];
  for (let i = 0; i < ring.length - 1; i++) {
    const a = ring[i];
    const b = ring[i + 1];
    out.push(a);
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const dist = Math.hypot(dx, dy);
    if (dist > maxStepDeg) {
      const steps = Math.min(24, Math.ceil(dist / maxStepDeg));
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        out.push([a[0] + dx * t, a[1] + dy * t]);
      }
    }
  }
  out.push(ring[ring.length - 1]);
  return out;
}

export function buildSphericalCountryGeo(
  geometry: GeoPolygonGeometry,
  surfaceRadius: number = GLOBE_RADIUS * 1.007,
  maxEdgeDeg: number = 5.5,
): {
  surfaceGeo: THREE.BufferGeometry;
  borderHighGeo: THREE.BufferGeometry;
  borderLowGeo: THREE.BufferGeometry;
} {
  const polygons =
    geometry.type === 'Polygon'
      ? [geometry.coordinates as number[][][]]
      : (geometry.coordinates as number[][][][]);

  const posOut: number[] = [];
  const normOut: number[] = [];
  const bHighOut: number[] = [];
  const bLowOut: number[] = [];

  const pushTriVertex = (lon: number, lat: number) => {
    const [nx, ny, nz] = lonLatToSphere(lon, lat, 1);
    normOut.push(nx, ny, nz);
    posOut.push(nx * surfaceRadius, ny * surfaceRadius, nz * surfaceRadius);
  };

  const emitRefinedTri = (
    ax: number,
    ay: number,
    bx: number,
    by: number,
    cx: number,
    cy: number,
    depth: number,
  ) => {
    const ab = Math.hypot(bx - ax, by - ay);
    const bc = Math.hypot(cx - bx, cy - by);
    const ca = Math.hypot(ax - cx, ay - cy);
    if (depth < 3 && Math.max(ab, bc, ca) > maxEdgeDeg) {
      const abx = (ax + bx) * 0.5;
      const aby = (ay + by) * 0.5;
      const bcx = (bx + cx) * 0.5;
      const bcy = (by + cy) * 0.5;
      const cax = (cx + ax) * 0.5;
      const cay = (cy + ay) * 0.5;
      emitRefinedTri(ax, ay, abx, aby, cax, cay, depth + 1);
      emitRefinedTri(abx, aby, bx, by, bcx, bcy, depth + 1);
      emitRefinedTri(cax, cay, bcx, bcy, cx, cy, depth + 1);
      emitRefinedTri(abx, aby, bcx, bcy, cax, cay, depth + 1);
      return;
    }
    pushTriVertex(ax, ay);
    pushTriVertex(bx, by);
    pushTriVertex(cx, cy);
  };

  const bRadius = surfaceRadius + 0.55;

  for (const poly of polygons) {
    if (!poly.length || poly[0].length < 3) continue;

    // 1. Border LOD segments
    for (let rIdx = 0; rIdx < poly.length; rIdx++) {
      const rawRing = poly[rIdx];
      const subRing = subdivideRingLonLat(rawRing, 4.5);
      for (let i = 0; i < subRing.length - 1; i++) {
        const [x1, y1, z1] = lonLatToSphere(subRing[i][0], subRing[i][1], bRadius);
        const [x2, y2, z2] = lonLatToSphere(subRing[i + 1][0], subRing[i + 1][1], bRadius);
        bHighOut.push(x1, y1, z1, x2, y2, z2);
      }
      if (rIdx === 0) {
        let lastPt = subRing[0];
        for (let i = 1; i < subRing.length; i++) {
          const cur = subRing[i];
          if (
            i === subRing.length - 1 ||
            Math.hypot(cur[0] - lastPt[0], cur[1] - lastPt[1]) >= 1.8
          ) {
            const [x1, y1, z1] = lonLatToSphere(lastPt[0], lastPt[1], bRadius);
            const [x2, y2, z2] = lonLatToSphere(cur[0], cur[1], bRadius);
            bLowOut.push(x1, y1, z1, x2, y2, z2);
            lastPt = cur;
          }
        }
      }
    }

    // 2. Curved Spherical Surface Triangulation
    const outerSub = subdivideRingLonLat(poly[0], maxEdgeDeg);
    const contour = outerSub.slice(0, -1).map((pt) => new THREE.Vector2(pt[0], pt[1]));
    if (contour.length < 3) continue;

    const holes: THREE.Vector2[][] = [];
    for (let h = 1; h < poly.length; h++) {
      if (poly[h].length < 4) continue;
      const hSub = subdivideRingLonLat(poly[h], maxEdgeDeg);
      const hPts = hSub.slice(0, -1).map((pt) => new THREE.Vector2(pt[0], pt[1]));
      if (hPts.length >= 3 && Math.abs(THREE.ShapeUtils.area(hPts)) > 0.005) {
        holes.push(hPts);
      }
    }

    let tris: number[][] = [];
    try {
      tris = THREE.ShapeUtils.triangulateShape(contour, holes);
    } catch {
      try {
        tris = THREE.ShapeUtils.triangulateShape(contour, []);
        holes.length = 0;
      } catch {
        continue;
      }
    }

    const allPts: THREE.Vector2[] = [...contour];
    for (const hPts of holes) allPts.push(...hPts);

    for (const tri of tris) {
      const a = allPts[tri[0]];
      const b = allPts[tri[1]];
      const c = allPts[tri[2]];
      if (!a || !b || !c) continue;
      // Ensure CCW outward winding
      const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
      if (cross < 0) {
        emitRefinedTri(a.x, a.y, c.x, c.y, b.x, b.y, 0);
      } else {
        emitRefinedTri(a.x, a.y, b.x, b.y, c.x, c.y, 0);
      }
    }
  }

  const surfaceGeo = new THREE.BufferGeometry();
  surfaceGeo.setAttribute('position', new THREE.Float32BufferAttribute(posOut, 3));
  surfaceGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normOut, 3));

  const borderHighGeo = new THREE.BufferGeometry();
  borderHighGeo.setAttribute('position', new THREE.Float32BufferAttribute(bHighOut, 3));

  const borderLowGeo = new THREE.BufferGeometry();
  borderLowGeo.setAttribute('position', new THREE.Float32BufferAttribute(bLowOut, 3));

  return { surfaceGeo, borderHighGeo, borderLowGeo };
}

