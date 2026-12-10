import * as THREE from 'three';
import type { CountryCode, GeoPolygonGeometry } from '../types/geo';

interface ProjectionSpec {
  originLon: number;
  originLat: number;
  cosLat: number;
  scale: number;
}

const PROJECTIONS: Record<CountryCode, ProjectionSpec> = {
  TH: {
    originLon: 100.85,
    originLat: 13.1,
    cosLat: Math.cos((13.1 * Math.PI) / 180),
    scale: 40,
  },
  LA: {
    originLon: 100.85,
    originLat: 13.1,
    cosLat: Math.cos((13.1 * Math.PI) / 180),
    scale: 40,
  },
  MM: {
    originLon: 100.85,
    originLat: 13.1,
    cosLat: Math.cos((13.1 * Math.PI) / 180),
    scale: 40,
  },
  US: {
    originLon: -96.5,
    originLat: 36.5,
    cosLat: Math.cos((37.0 * Math.PI) / 180),
    scale: 16,
  },
  JP: {
    originLon: 137.0,
    originLat: 36.2,
    cosLat: Math.cos((36.2 * Math.PI) / 180),
    scale: 28,
  },
};

export function projectLonLat(
  lon: number,
  lat: number,
  country: CountryCode = 'TH',
): [number, number] {
  const spec = PROJECTIONS[country];
  const x = (lon - spec.originLon) * spec.cosLat * spec.scale;
  const y = (lat - spec.originLat) * spec.scale;
  return [x, y];
}

export function projectToWorld(
  lon: number,
  lat: number,
  yHeight = 0,
  country: CountryCode = 'TH',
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
      const holePath = new THREE.Path();
      holeRing.forEach((pt, idx) => {
        const [x, y] = projectLonLat(pt[0], pt[1], country);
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

export function buildExtrudedGeo(
  geometry: GeoPolygonGeometry,
  country: CountryCode = 'TH',
): {
  extrudeGeometry: THREE.ExtrudeGeometry;
  borderGeometry: THREE.BufferGeometry;
} {
  const shapes = buildShapesFromGeometry(geometry, country);
  const extrudeGeometry = new THREE.ExtrudeGeometry(shapes, {
    depth: 1,
    bevelEnabled: false,
    curveSegments: 1,
  });

  const positions: number[] = [];
  const polygons =
    geometry.type === 'Polygon'
      ? [geometry.coordinates as number[][][]]
      : (geometry.coordinates as number[][][][]);

  for (const poly of polygons) {
    for (const ring of poly) {
      for (let i = 0; i < ring.length - 1; i++) {
        const [x1, y1] = projectLonLat(ring[i][0], ring[i][1], country);
        const [x2, y2] = projectLonLat(ring[i + 1][0], ring[i + 1][1], country);
        positions.push(x1, y1, 1.004, x2, y2, 1.004);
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
