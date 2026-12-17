import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useThree, type ThreeEvent } from '@react-three/fiber';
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
  extraTerritories?: WorldCountryItem[];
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

const ENCLAVE_MICRO_CODES = new Set([
  'VAT',
  'SMR',
  'MCO',
  'LIE',
  'AND',
  'MLT',
  'LUX',
  'BHR',
  'SGP',
  'BRN',
  'PSX',
  'LSO',
  'SWZ',
  'GMB',
]);

export const GlobeLayer: React.FC<GlobeLayerProps> = React.memo(
  ({
    countries,
    extraTerritories = [],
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
    const { invalidate } = useThree();

    const { mergedMesh, mergedBorderHigh, triMeta, extraSurfGeo, extraBorderGeo } = useMemo(() => {
      const surfList: THREE.BufferGeometry[] = [];
      const bHighList: THREE.BufferGeometry[] = [];
      const meta: TriMeta[] = [];

      let triCursor = 0;
      let vertCursor = 0;

      for (const c of countries) {
        const baseRadius = c.playableCode ? GLOBE_RADIUS + 2.2 : GLOBE_RADIUS + 1.35;
        const radius = ENCLAVE_MICRO_CODES.has(c.code)
          ? Math.max(baseRadius, GLOBE_RADIUS + 2.75)
          : baseRadius;
        const { surfaceGeo, borderHighGeo, borderLowGeo } = buildSphericalCountryGeo(
          c.geometry,
          radius,
          3.0,
        );
        borderLowGeo.dispose();

        const posAttr = surfaceGeo.getAttribute('position');
        if (!posAttr || posAttr.count === 0) {
          surfaceGeo.dispose();
          borderHighGeo.dispose();
          continue;
        }
        const vertCount = posAttr.count;
        const triCount = vertCount / 3;

        surfList.push(surfaceGeo);
        if (borderHighGeo.getAttribute('position')?.count) bHighList.push(borderHighGeo);
        else borderHighGeo.dispose();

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

      for (const g of surfList) g.dispose();
      for (const g of bHighList) g.dispose();

      if (m && m.getAttribute('position')) {
        const count = m.getAttribute('position').count;
        m.setAttribute(
          'color',
          new THREE.BufferAttribute(new Float32Array(count * 3), 3),
        );
      }

      // Passive non-195 visual backdrop territories (e.g. Greenland, Taiwan)
      const exSurfs: THREE.BufferGeometry[] = [];
      const exBorders: THREE.BufferGeometry[] = [];
      for (const ex of extraTerritories) {
        const radius = ex.playableCode ? GLOBE_RADIUS + 2.0 : GLOBE_RADIUS + 1.25;
        const { surfaceGeo, borderHighGeo, borderLowGeo } = buildSphericalCountryGeo(
          ex.geometry,
          radius,
          3.0,
        );
        borderLowGeo.dispose();
        if (surfaceGeo.getAttribute('position')?.count) exSurfs.push(surfaceGeo);
        else surfaceGeo.dispose();
        if (borderHighGeo.getAttribute('position')?.count) exBorders.push(borderHighGeo);
        else borderHighGeo.dispose();
      }
      const exM = exSurfs.length > 0 ? mergeGeometries(exSurfs, false) : null;
      const exB = exBorders.length > 0 ? mergeGeometries(exBorders, false) : null;
      for (const g of exSurfs) g.dispose();
      for (const g of exBorders) g.dispose();

      return {
        mergedMesh: m,
        mergedBorderHigh: bh,
        triMeta: meta,
        extraSurfGeo: exM,
        extraBorderGeo: exB,
      };
    }, [countries, extraTerritories]);

    useEffect(() => {
      return () => {
        mergedMesh?.dispose();
        mergedBorderHigh?.dispose();
        extraSurfGeo?.dispose();
        extraBorderGeo?.dispose();
      };
    }, [mergedMesh, mergedBorderHigh, extraSurfGeo, extraBorderGeo]);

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
      const cSoon = new THREE.Color(theme === 'dark' ? '#24384E' : '#CEDAE6');
      const cSoonHover = new THREE.Color(theme === 'dark' ? '#3B5570' : '#94A3B8');
      const cDim = new THREE.Color(theme === 'dark' ? '#162638' : '#E2E8F0');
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
    const microPadGeo = useMemo(() => new THREE.SphereGeometry(2.0, 10, 8), []);
    useEffect(() => {
      return () => {
        cityDiamondGeo.dispose();
        microPadGeo.dispose();
      };
    }, [cityDiamondGeo, microPadGeo]);

    const microstateCountries = useMemo(
      () =>
        countries.filter(
          (c) => c.areaSqKm < 1200 || ENCLAVE_MICRO_CODES.has(c.code),
        ),
      [countries],
    );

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
    const wrongFlash = locateWrongFlashId;

    return (
      <group>
        {/* Earth Ocean Sphere (96x64 smooth curvature) */}
        <mesh renderOrder={0}>
          <sphereGeometry args={[GLOBE_RADIUS, 96, 64]} />
          <meshStandardMaterial
            color={theme === 'dark' ? '#0F2742' : '#B7D5EE'}
            roughness={0.82}
            metalness={0.05}
          />
        </mesh>

        {/* Atmospheric Rim Halo */}
        <mesh>
          <sphereGeometry args={[GLOBE_RADIUS * 1.032, 64, 40]} />
          <meshBasicMaterial
            color={theme === 'dark' ? '#2DD4BF' : '#38BDF8'}
            transparent
            opacity={theme === 'dark' ? 0.065 : 0.09}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Spherical Graticule Lines */}
        <lineSegments geometry={graticuleGeo} renderOrder={1}>
          <lineBasicMaterial
            color={theme === 'dark' ? '#1E3F66' : '#94A3B8'}
            transparent
            opacity={0.34}
          />
        </lineSegments>

        {/* Passive Non-195 Visual Backdrop Territories (Greenland / Taiwan) */}
        {extraSurfGeo && (
          <mesh geometry={extraSurfGeo} renderOrder={2}>
            <meshStandardMaterial
              color={theme === 'dark' ? '#1E3044' : '#CBD5E1'}
              roughness={0.65}
              metalness={0.04}
              polygonOffset
              polygonOffsetFactor={1}
              polygonOffsetUnits={1}
            />
          </mesh>
        )}
        {extraBorderGeo && (
          <lineSegments geometry={extraBorderGeo} renderOrder={3}>
            <lineBasicMaterial
              color={theme === 'dark' ? '#526880' : '#64748B'}
              transparent
              opacity={0.5}
            />
          </lineSegments>
        )}

        {/* Unified 195-Country Curved Spherical Surface */}
        {mergedMesh && (
          <mesh
            geometry={mergedMesh}
            renderOrder={2}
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
              roughness={0.58}
              metalness={0.04}
              polygonOffset
              polygonOffsetFactor={1}
              polygonOffsetUnits={1}
            />
          </mesh>
        )}

        {/* Full-Fidelity Curved Country Borders */}
        {mergedBorderHigh && (
          <lineSegments geometry={mergedBorderHigh} renderOrder={3}>
            <lineBasicMaterial
              color={theme === 'dark' ? '#647C96' : '#475569'}
              transparent
              opacity={0.62}
            />
          </lineSegments>
        )}

        {/* Clickable Microstate Target Pads (Vatican, Monaco, San Marino, Pacific/Caribbean islands) */}
        {!showHome &&
          cities.length === 0 &&
          microstateCountries.map((c) => {
            const inZone = worldZoneFilter === 'all' || c.continent.en === worldZoneFilter;
            const inPlay =
              worldFilter === 'all' ||
              (worldFilter === 'playable' && Boolean(c.playableCode)) ||
              (worldFilter === 'soon' && !c.playableCode);
            if (!inZone || !inPlay) return null;

            const anchor = c.capital?.lonLat ?? c.centroid;
            const pos = lonLatToSphere(anchor[0], anchor[1], GLOBE_RADIUS + 3.6);
            const isSel = selectedComingSoon?.code === c.code || selectedId === c.code;
            const isHov = hoveredComingSoon?.code === c.code || hoveredId === c.code;
            const isSolved = solvedSet.has(c.code);
            const isRev = revealedSet.has(c.code);
            const isHint = mode === 'locate' && hintCode === c.code;
            const isWrong = wrongFlash === c.code;

            let dotColor = c.playableCode
              ? '#10B981'
              : theme === 'dark'
                ? '#4B6B8C'
                : '#64748B';
            if (isSolved) dotColor = '#10B981';
            else if (isRev) dotColor = '#F59E0B';
            if (isHint) dotColor = '#FB923C';
            if (isSel) dotColor = '#F97316';
            else if (isHov) dotColor = '#38BDF8';
            if (isWrong) dotColor = '#EF4444';

            return (
              <mesh
                key={`micro-g-${c.code}`}
                geometry={microPadGeo}
                position={pos}
                scale={isSel || isHov || isHint ? 1.35 : 0.92}
                renderOrder={4}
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
                  onSelectCountry(c);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = 'pointer';
                  onHoverCountry(c);
                }}
                onPointerOut={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = 'auto';
                  onHoverCountry(null);
                }}
              >
                <meshStandardMaterial
                  color={dotColor}
                  emissive={isSel || isHov || isHint ? dotColor : '#000000'}
                  emissiveIntensity={0.45}
                />
              </mesh>
            );
          })}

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
