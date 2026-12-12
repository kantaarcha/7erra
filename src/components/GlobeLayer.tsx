import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type {
  AppTheme,
  CityItem,
  CountryCode,
  Language,
  StudyMode,
  WorldCountryItem,
  WorldZoneFilter,
} from '../types/geo';
import {
  GLOBE_RADIUS,
  buildSphericalCountryGeo,
  getCartoTexture,
  lonLatToSphere,
} from '../utils/geoTo3d';
import { translations } from '../i18n/translations';

interface TriMeta {
  startTri: number;
  endTri: number;
  startVert: number;
  endVert: number;
  item: WorldCountryItem;
}

interface GlobeLayerProps {
  countries: WorldCountryItem[];
  cities: CityItem[];
  showHome: boolean;
  showLabels: boolean;
  showMastery: boolean;
  theme: AppTheme;
  uiLang: Language;
  mode: StudyMode;
  worldFilter: 'all' | 'playable' | 'soon';
  worldZoneFilter: WorldZoneFilter;
  selectedId: string | null;
  hoveredId: string | null;
  hoveredCityId: string | null;
  neighborHovered: CountryCode | null;
  selectedComingSoon: WorldCountryItem | null;
  hoveredComingSoon: WorldCountryItem | null;
  locateCorrectIds: string[];
  locateWrongFlashId: string | null;
  hintCode: string | null;
  recallFoundIds: string[];
  recallRevealedIds: string[];
  locateDoneSet: Set<string>;
  recallDoneSet: Set<string>;
  onSelectCountry: (item: WorldCountryItem) => void;
  onHoverCountry: (item: WorldCountryItem | null) => void;
  onHoverCity: (id: string | null) => void;
  onSelectCityParent: (parentCode: string) => void;
}

export const GlobeLayer: React.FC<GlobeLayerProps> = React.memo(
  ({
    countries,
    cities,
    showHome,
    showLabels,
    showMastery,
    theme,
    uiLang,
    mode,
    worldFilter,
    worldZoneFilter,
    selectedId,
    hoveredId,
    hoveredCityId,
    neighborHovered,
    selectedComingSoon,
    hoveredComingSoon,
    locateCorrectIds,
    locateWrongFlashId,
    hintCode,
    recallFoundIds,
    recallRevealedIds,
    locateDoneSet,
    recallDoneSet,
    onSelectCountry,
    onHoverCountry,
    onHoverCity,
    onSelectCityParent,
  }) => {
    const downPos = useRef<[number, number] | null>(null);
    const { camera, invalidate } = useThree();
    const [zoomedOut, setZoomedOut] = useState(false);

    useFrame(() => {
      const dist = camera.position.length();
      const isFar = dist > 530;
      if (isFar !== zoomedOut) {
        setZoomedOut(isFar);
        invalidate();
      }
    });

    const cartoTex = useMemo(() => getCartoTexture(), []);

    const {
      mergedMesh,
      mergedBorderHigh,
      mergedBorderLow,
      triMeta,
    } = useMemo(() => {
      const surfList: THREE.BufferGeometry[] = [];
      const bHighList: THREE.BufferGeometry[] = [];
      const bLowList: THREE.BufferGeometry[] = [];
      const meta: TriMeta[] = [];

      let triCursor = 0;
      let vertCursor = 0;

      for (const c of countries) {
        const radius = c.playableCode ? GLOBE_RADIUS * 1.011 : GLOBE_RADIUS * 1.005;
        const { surfaceGeo, borderHighGeo, borderLowGeo } = buildSphericalCountryGeo(
          c.geometry,
          radius,
          5.5,
        );
        const posAttr = surfaceGeo.getAttribute('position');
        if (!posAttr || posAttr.count === 0) {
          surfaceGeo.dispose();
          borderHighGeo.dispose();
          borderLowGeo.dispose();
          continue;
        }
        const vertCount = posAttr.count;
        const triCount = vertCount / 3;

        // Add uniform planar UV for subtle cartographic micro-texture
        const uvArr = new Float32Array(vertCount * 2);
        const arr = posAttr.array as Float32Array;
        for (let v = 0; v < vertCount; v++) {
          uvArr[v * 2] = (arr[v * 3] + arr[v * 3 + 2]) * 0.025;
          uvArr[v * 2 + 1] = arr[v * 3 + 1] * 0.025;
        }
        surfaceGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));

        surfList.push(surfaceGeo);
        if (borderHighGeo.getAttribute('position')?.count) bHighList.push(borderHighGeo);
        else borderHighGeo.dispose();
        if (borderLowGeo.getAttribute('position')?.count) bLowList.push(borderLowGeo);
        else borderLowGeo.dispose();

        meta.push({
          startTri: triCursor,
          endTri: triCursor + triCount,
          startVert: vertCursor,
          endVert: vertCursor + vertCount,
          item: c,
        });
        triCursor += triCount;
        vertCursor += vertCount;
      }

      const m = surfList.length > 0 ? mergeGeometries(surfList, false) : null;
      const bh = bHighList.length > 0 ? mergeGeometries(bHighList, false) : null;
      const bl = bLowList.length > 0 ? mergeGeometries(bLowList, false) : null;

      for (const g of surfList) g.dispose();
      for (const g of bHighList) g.dispose();
      for (const g of bLowList) g.dispose();

      if (m && m.getAttribute('position')) {
        const count = m.getAttribute('position').count;
        m.setAttribute(
          'color',
          new THREE.BufferAttribute(new Float32Array(count * 3), 3),
        );
      }

      return {
        mergedMesh: m,
        mergedBorderHigh: bh,
        mergedBorderLow: bl,
        triMeta: meta,
      };
    }, [countries]);

    useEffect(() => {
      return () => {
        mergedMesh?.dispose();
        mergedBorderHigh?.dispose();
        mergedBorderLow?.dispose();
      };
    }, [mergedMesh, mergedBorderHigh, mergedBorderLow]);

    const graticuleGeo = useMemo(() => {
      const pts: number[] = [];
      const r = GLOBE_RADIUS * 1.002;
      for (let lat = -60; lat <= 60; lat += 30) {
        for (let lon = -180; lon < 180; lon += 10) {
          const [x1, y1, z1] = lonLatToSphere(lon, lat, r);
          const [x2, y2, z2] = lonLatToSphere(lon + 10, lat, r);
          pts.push(x1, y1, z1, x2, y2, z2);
        }
      }
      for (let lon = -180; lon < 180; lon += 30) {
        for (let lat = -80; lat < 80; lat += 10) {
          const [x1, y1, z1] = lonLatToSphere(lon, lat, r);
          const [x2, y2, z2] = lonLatToSphere(lon, lat + 10, r);
          pts.push(x1, y1, z1, x2, y2, z2);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      return g;
    }, []);

    useEffect(() => () => graticuleGeo.dispose(), [graticuleGeo]);

    // Update vertex colors efficiently whenever hover/selection/quiz state/theme/filter changes
    useEffect(() => {
      if (!mergedMesh) return;
      const colorAttr = mergedMesh.getAttribute('color') as
        | THREE.BufferAttribute
        | undefined;
      if (!colorAttr) return;

      const arr = colorAttr.array as Float32Array;
      const tmp = new THREE.Color();

      const cPlayable = new THREE.Color(theme === 'dark' ? '#10B981' : '#34D399');
      const cPlayableHover = new THREE.Color(theme === 'dark' ? '#34D399' : '#059669');
      const cSoon = new THREE.Color(theme === 'dark' ? '#19293C' : '#CBD5E1');
      const cSoonHover = new THREE.Color(theme === 'dark' ? '#3B4D63' : '#94A3B8');
      const cDim = new THREE.Color(theme === 'dark' ? '#0F1B29' : '#E2E8F0');
      const cSelected = new THREE.Color(theme === 'dark' ? '#F97316' : '#EA580C');
      const cCorrect = new THREE.Color(theme === 'dark' ? '#10B981' : '#059669');
      const cRevealed = new THREE.Color(theme === 'dark' ? '#F59E0B' : '#D97706');
      const cWrong = new THREE.Color(theme === 'dark' ? '#EF4444' : '#DC2626');
      const cHint = new THREE.Color(theme === 'dark' ? '#FB923C' : '#F97316');
      const cTeal = new THREE.Color(theme === 'dark' ? '#14B8A6' : '#0D9488');

      const correctSet = new Set(locateCorrectIds);
      const foundSet = new Set(recallFoundIds);
      const revSet = new Set(recallRevealedIds);

      for (const tm of triMeta) {
        const c = tm.item;
        const inZone = worldZoneFilter === 'all' || c.continent.en === worldZoneFilter;
        const inPlayFilter =
          worldFilter === 'all' ||
          (worldFilter === 'playable' && Boolean(c.playableCode)) ||
          (worldFilter === 'soon' && !c.playableCode);
        const inFilter = inZone && inPlayFilter;

        const isPlayable = Boolean(c.playableCode);
        const isHov =
          !showHome &&
          ((c.playableCode && neighborHovered === c.playableCode) ||
            hoveredComingSoon?.code === c.code ||
            hoveredId === c.code);
        const isSel =
          !showHome &&
          (selectedComingSoon?.code === c.code || selectedId === c.code);

        if (!inFilter && !showHome) {
          tmp.copy(cDim);
        } else if (showHome || mode === 'explore') {
          if (showMastery && mode === 'explore' && !showHome) {
            if (locateDoneSet.has(c.code) && recallDoneSet.has(c.code)) {
              tmp.copy(cCorrect);
            } else if (locateDoneSet.has(c.code) || recallDoneSet.has(c.code)) {
              tmp.copy(cTeal);
            } else {
              tmp.copy(isPlayable ? cPlayable : cSoon);
            }
          } else {
            tmp.copy(isPlayable ? cPlayable : cSoon);
          }
          if (isSel) tmp.copy(cSelected);
          else if (isHov) tmp.copy(isPlayable ? cPlayableHover : cSoonHover);
        } else {
          // Locate or Recall on World Map / Globe
          const isSolved =
            (mode === 'locate' && correctSet.has(c.code)) ||
            (mode === 'recall' && foundSet.has(c.code));
          const isRev = mode === 'recall' && revSet.has(c.code);
          const isHint = mode === 'locate' && hintCode === c.code;
          const isWrong = locateWrongFlashId === c.code;

          tmp.set(isPlayable ? (theme === 'dark' ? '#173732' : '#B9E6D3') : '#19293C');
          if (!isPlayable) tmp.copy(cSoon);
          if (isSolved) tmp.copy(cCorrect);
          else if (isRev) tmp.copy(cRevealed);
          if (isHint) tmp.copy(cHint);
          if (isHov && !isSolved) tmp.copy(cTeal);
          if (isWrong) tmp.copy(cWrong);
        }

        for (let v = tm.startVert; v < tm.endVert; v++) {
          const i3 = v * 3;
          arr[i3] = tmp.r;
          arr[i3 + 1] = tmp.g;
          arr[i3 + 2] = tmp.b;
        }
      }
      colorAttr.needsUpdate = true;
      invalidate();
    }, [
      mergedMesh,
      triMeta,
      theme,
      showHome,
      showMastery,
      mode,
      worldFilter,
      worldZoneFilter,
      selectedId,
      hoveredId,
      neighborHovered,
      selectedComingSoon,
      hoveredComingSoon,
      locateCorrectIds,
      locateWrongFlashId,
      hintCode,
      recallFoundIds,
      recallRevealedIds,
      locateDoneSet,
      recallDoneSet,
      invalidate,
    ]);

    const findCountryFromFace = (
      faceIndex: number | null | undefined,
    ): WorldCountryItem | null => {
      if (faceIndex === undefined || faceIndex === null || faceIndex < 0) return null;
      let lo = 0;
      let hi = triMeta.length - 1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        const m = triMeta[mid];
        if (faceIndex < m.startTri) hi = mid - 1;
        else if (faceIndex >= m.endTri) lo = mid + 1;
        else return m.item;
      }
      return null;
    };

    const t = translations[uiLang];
    const activeCountryLabel = useMemo(() => {
      if (showHome) return null;
      if (hoveredComingSoon) return hoveredComingSoon;
      if (neighborHovered) {
        return countries.find((c) => c.playableCode === neighborHovered) ?? null;
      }
      if (selectedComingSoon) return selectedComingSoon;
      if (selectedId) {
        return countries.find((c) => c.code === selectedId) ?? null;
      }
      return null;
    }, [
      showHome,
      hoveredComingSoon,
      neighborHovered,
      selectedComingSoon,
      selectedId,
      countries,
    ]);

    const cityDiamondGeo = useMemo(() => new THREE.OctahedronGeometry(2.8, 0), []);
    useEffect(() => () => cityDiamondGeo.dispose(), [cityDiamondGeo]);

    const solvedSet = useMemo(
      () =>
        new Set(
          mode === 'locate'
            ? locateCorrectIds
            : mode === 'recall'
              ? recallFoundIds
              : [],
        ),
      [mode, locateCorrectIds, recallFoundIds],
    );
    const revealedSet = useMemo(
      () => (mode === 'recall' ? new Set(recallRevealedIds) : new Set<string>()),
      [mode, recallRevealedIds],
    );

    const activeBorderGeo = zoomedOut ? mergedBorderLow : mergedBorderHigh;

    return (
      <group>
        {/* Earth Ocean Sphere */}
        <mesh>
          <sphereGeometry args={[GLOBE_RADIUS, 64, 48]} />
          <meshStandardMaterial
            color={theme === 'dark' ? '#091525' : '#C8DAEC'}
            roughness={0.86}
            metalness={0.08}
          />
        </mesh>

        {/* Atmospheric Rim Halo */}
        <mesh>
          <sphereGeometry args={[GLOBE_RADIUS * 1.032, 48, 32]} />
          <meshBasicMaterial
            color={theme === 'dark' ? '#14B8A6' : '#38BDF8'}
            transparent
            opacity={theme === 'dark' ? 0.055 : 0.08}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Spherical Graticule Lines */}
        <lineSegments geometry={graticuleGeo}>
          <lineBasicMaterial
            color={theme === 'dark' ? '#1E3A5F' : '#94A3B8'}
            transparent
            opacity={0.32}
          />
        </lineSegments>

        {/* Unified 177-Country Curved Spherical Surface */}
        {mergedMesh && (
          <mesh
            geometry={mergedMesh}
            onPointerDown={(e: ThreeEvent<PointerEvent>) => {
              if (showHome) return;
              e.stopPropagation();
              downPos.current = [e.clientX, e.clientY];
            }}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              if (showHome) return;
              e.stopPropagation();
              if (e.button !== 0) return;
              if (downPos.current) {
                const d = Math.hypot(
                  e.clientX - downPos.current[0],
                  e.clientY - downPos.current[1],
                );
                if (d > 7) return;
              }
              const hit = findCountryFromFace(e.faceIndex);
              if (hit) onSelectCountry(hit);
            }}
            onPointerMove={(e: ThreeEvent<PointerEvent>) => {
              if (showHome) return;
              e.stopPropagation();
              const hit = findCountryFromFace(e.faceIndex);
              document.body.style.cursor = hit ? 'pointer' : 'auto';
              onHoverCountry(hit);
            }}
            onPointerOut={(e: ThreeEvent<PointerEvent>) => {
              if (showHome) return;
              e.stopPropagation();
              document.body.style.cursor = 'auto';
              onHoverCountry(null);
            }}
          >
            <meshStandardMaterial
              vertexColors
              map={cartoTex ?? undefined}
              roughness={0.55}
              metalness={0.08}
              polygonOffset
              polygonOffsetFactor={1}
              polygonOffsetUnits={1}
            />
          </mesh>
        )}

        {/* Dual-LOD Borders (Simplified when Zoomed Out) */}
        {activeBorderGeo && (
          <lineSegments geometry={activeBorderGeo}>
            <lineBasicMaterial
              color={theme === 'dark' ? '#475569' : '#64748B'}
              transparent
              opacity={zoomedOut ? 0.45 : 0.72}
            />
          </lineSegments>
        )}

        {/* World Capitals Beacons on Globe */}
        {!showHome &&
          cities.map((city) => {
            const pos = lonLatToSphere(
              city.lonLat[0],
              city.lonLat[1],
              GLOBE_RADIUS * 1.028,
            );
            const isHovered = hoveredCityId === city.id;
            const isSolved = solvedSet.has(city.parentCode);
            const isRev = revealedSet.has(city.parentCode);
            const color = isHovered
              ? '#FBBF24'
              : isSolved
                ? '#10B981'
                : isRev
                  ? '#F59E0B'
                  : '#F97316';
            return (
              <group key={city.id} position={pos}>
                <mesh
                  geometry={cityDiamondGeo}
                  scale={isHovered ? 1.45 : isSolved ? 1.25 : 1}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    downPos.current = [e.clientX, e.clientY];
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (e.button !== 0) return;
                    if (downPos.current) {
                      const d = Math.hypot(
                        e.clientX - downPos.current[0],
                        e.clientY - downPos.current[1],
                      );
                      if (d > 7) return;
                    }
                    onSelectCityParent(city.parentCode);
                  }}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    document.body.style.cursor = 'pointer';
                    onHoverCity(city.id);
                  }}
                  onPointerOut={(e) => {
                    e.stopPropagation();
                    document.body.style.cursor = 'auto';
                    onHoverCity(null);
                  }}
                >
                  <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={0.4}
                    flatShading
                  />
                </mesh>
                {(isHovered ||
                  selectedId === city.parentCode ||
                  isRev ||
                  (mode === 'explore' && showLabels && isSolved)) && (
                  <Html center zIndexRange={[11, 0]} style={{ pointerEvents: 'none' }}>
                    <div
                      className={`city-3d-label ${theme} ${
                        isHovered || selectedId === city.parentCode ? 'active' : ''
                      }`}
                    >
                      <span className="city-star">◆</span>
                      <span>{city.name[uiLang]}</span>
                    </div>
                  </Html>
                )}
              </group>
            );
          })}

        {/* Floating Tooltip for Active Hover / Selected Country on Globe */}
        {activeCountryLabel &&
          mode === 'explore' &&
          cities.length === 0 && (
            <Html
              position={lonLatToSphere(
                activeCountryLabel.centroid[0],
                activeCountryLabel.centroid[1],
                GLOBE_RADIUS * 1.045,
              )}
              center
              zIndexRange={[12, 0]}
              style={{ pointerEvents: 'none' }}
            >
              <div
                className={`map-3d-label ${theme} highlighted ${
                  !activeCountryLabel.playableCode ? 'coming-soon-pill' : ''
                }`}
              >
                <span className="map-3d-label-main">
                  {activeCountryLabel.name[uiLang]} (
                  {uiLang === 'th'
                    ? activeCountryLabel.name.en
                    : activeCountryLabel.name.th}
                  )
                </span>
                <span className="map-3d-label-sub">
                  {activeCountryLabel.playableCode
                    ? uiLang === 'th'
                      ? 'คลิกเพื่อเข้าฝึก'
                      : 'Click to Study'
                    : t.comingSoonLong}
                </span>
              </div>
            </Html>
          )}
      </group>
    );
  },
);

GlobeLayer.displayName = 'GlobeLayer';
