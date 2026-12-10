import * as THREE from 'three';
import type { GeoPolygonGeometry } from '../types/geo';

// Bangkok bounding center (approx)
const ORIGIN_LON = 100.625;
const ORIGIN_LAT = 13.755;
const COS_LAT = Math.cos((ORIGIN_LAT * Math.PI) / 180);
const WORLD_SCALE = 38; // ~22 world units across Bangkok

/**
 * Convert [lon, lat] into local 2D plane coordinates (x = East, y = North).
 * When extruded along +Z and rotated [-PI/2, 0, 0]:
 *   worldX = x (East is right)
 *   worldY = extrusionHeight (Up)
 *   worldZ = -y (North is away / top of screen)
 */
export function projectLonLat(lon: number, lat: number): [number, number] {
  const x = (lon - ORIGIN_LON) * COS_LAT * WORLD_SCALE;
  const y = (lat - ORIGIN_LAT) * WORLD_SCALE;
  return [x, y];
}

/**
 * Convert [lon, lat] directly to 3D world coordinates [x, yHeight, z]
 */
export function projectToWorld(lon: number, lat: number, yHeight = 0): [number, number, number] {
  const [x, y] = projectLonLat(lon, lat);
  return [x, yHeight, -y];
}

export function buildShapesFromGeometry(geometry: GeoPolygonGeometry): THREE.Shape[] {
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
      const [x, y] = projectLonLat(pt[0], pt[1]);
      if (idx === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
    shape.closePath();

    // Holes
    for (let h = 1; h < poly.length; h++) {
      const holeRing = poly[h];
      if (holeRing.length < 3) continue;
      const holePath = new THREE.Path();
      holeRing.forEach((pt, idx) => {
        const [x, y] = projectLonLat(pt[0], pt[1]);
        if (idx === 0) holePath.moveTo(x, y);
        else holePath.lineTo(x, y);
      });
      holePath.closePath();
      shape.holes.push(holePath);
    }

    shapes.push(shape);
  }

  return shapes;
}

export function buildExtrudedGeo(geometry: GeoPolygonGeometry): {
  extrudeGeometry: THREE.ExtrudeGeometry;
  borderGeometry: THREE.BufferGeometry;
} {
  const shapes = buildShapesFromGeometry(geometry);
  const extrudeGeometry = new THREE.ExtrudeGeometry(shapes, {
    depth: 1, // Unit depth; scaled dynamically via mesh.scale.z before rotation or mesh.scale.y after rotation
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 1,
  });

  // Build crisp top-cap border line segments (at z = 1.022 in local pre-rotated coords)
  const positions: number[] = [];
  const polygons =
    geometry.type === 'Polygon'
      ? [geometry.coordinates as number[][][]]
      : (geometry.coordinates as number[][][][]);

  for (const poly of polygons) {
    for (const ring of poly) {
      for (let i = 0; i < ring.length - 1; i++) {
        const [x1, y1] = projectLonLat(ring[i][0], ring[i][1]);
        const [x2, y2] = projectLonLat(ring[i + 1][0], ring[i + 1][1]);
        positions.push(x1, y1, 1.025, x2, y2, 1.025);
      }
    }
  }

  const borderGeometry = new THREE.BufferGeometry();
  borderGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  );

  return { extrudeGeometry, borderGeometry };
}

export function computeWorldBounds(geometries: GeoPolygonGeometry[]): {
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
          const [wx, , wz] = projectToWorld(pt[0], pt[1], 0);
          if (wx < minX) minX = wx;
          if (wx > maxX) maxX = wx;
          if (wz < minZ) minZ = wz;
          if (wz > maxZ) maxZ = wz;
        }
      }
    }
  }

  if (!Number.isFinite(minX)) {
    return { center: [0, 0, 0], span: 16 };
  }

  const cx = (minX + maxX) / 2;
  const cz = (minZ + maxZ) / 2;
  const span = Math.max(maxX - minX, maxZ - minZ, 1.2);
  return { center: [cx, 0, cz], span };
}

export function cameraForBounds(
  center: [number, number, number],
  span: number,
  topDown: boolean,
): { target: [number, number, number]; position: [number, number, number] } {
  const [cx, , cz] = center;
  const dist = Math.max(span * 0.92, 2.6);
  if (topDown) {
    return {
      target: [cx, 0.3, cz],
      position: [cx, dist * 1.15, cz + 0.35],
    };
  }
  return {
    target: [cx, 0.3, cz],
    position: [cx, dist * 0.85, cz + dist * 0.72],
  };
}
