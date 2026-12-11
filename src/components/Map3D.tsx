import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  getActiveCityList,
  getActiveDistrictList,
  getActiveProvinceList,
  getActiveSubdistrictList,
  useTerraStore,
} from '../store/useTerraStore';
import { buildExtrudedGeo, projectLonLat, projectToWorld } from '../utils/geoTo3d';
import { translations } from '../i18n/translations';
import type {
  CityItem,
  CountryCode,
  GeoPolygonGeometry,
  RegionFilter,
  WorldCountryItem,
} from '../types/geo';

interface BlockVisualProps {
  id: string;
  country?: CountryCode;
  geometry: GeoPolygonGeometry;
  centroid: [number, number];
  targetHeight: number;
  targetColor: string;
  borderColor: string;
  dimmed: boolean;
  labelText?: string;
  labelSubtext?: string;
  showLabel: boolean;
  isHighlightedLabel: boolean;
  theme: 'dark' | 'light';
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

const MapBlock: React.FC<BlockVisualProps> = React.memo(
  ({
    id,
    country = 'TH',
    geometry,
    centroid,
    targetHeight,
    targetColor,
    borderColor,
    dimmed,
    labelText,
    labelSubtext,
    showLabel,
    isHighlightedLabel,
    theme,
    onSelect,
    onHover,
  }) => {
    const groupRef = useRef<THREE.Group>(null);
    const matRef = useRef<THREE.MeshStandardMaterial>(null);
    const downPos = useRef<[number, number] | null>(null);
    const currentHeight = useRef(targetHeight * 0.7);

    const { extrudeGeometry, borderGeometry } = useMemo(
      () => buildExtrudedGeo(geometry, country),
      [geometry, country],
    );

    useEffect(() => {
      return () => {
        extrudeGeometry.dispose();
        borderGeometry.dispose();
      };
    }, [extrudeGeometry, borderGeometry]);

    const colorObj = useMemo(() => new THREE.Color(targetColor), [targetColor]);

    useFrame((_, delta) => {
      const speed = Math.min(1, delta * 10);
      currentHeight.current = THREE.MathUtils.lerp(
        currentHeight.current,
        targetHeight,
        speed,
      );
      if (groupRef.current) {
        groupRef.current.scale.set(1, 1, currentHeight.current);
      }
      if (matRef.current) {
        matRef.current.color.lerp(colorObj, speed);
      }
    });

    const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      downPos.current = [e.clientX, e.clientY];
    };

    const handleClick = (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      if (e.button !== 0) return;
      if (downPos.current) {
        const dist = Math.hypot(
          e.clientX - downPos.current[0],
          e.clientY - downPos.current[1],
        );
        if (dist > 7) return;
      }
      onSelect(id);
    };

    const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
      onHover(id);
    };

    const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'auto';
      onHover(null);
    };

    const labelWorldPos = useMemo(
      () => projectToWorld(centroid[0], centroid[1], targetHeight * 1.18, country),
      [centroid, targetHeight, country],
    );

    return (
      <group>
        <group
          ref={groupRef}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[1, 1, targetHeight]}
        >
          <mesh
            geometry={extrudeGeometry}
            castShadow
            receiveShadow
            onPointerDown={handlePointerDown}
            onClick={handleClick}
            onPointerOver={handlePointerOver}
            onPointerOut={handlePointerOut}
          >
            <meshStandardMaterial
              ref={matRef}
              color={targetColor}
              roughness={0.5}
              metalness={0.08}
              transparent={dimmed}
              opacity={dimmed ? 0.25 : 1}
            />
          </mesh>
          <lineSegments geometry={borderGeometry}>
            <lineBasicMaterial
              color={borderColor}
              transparent
              opacity={dimmed ? 0.15 : 0.72}
            />
          </lineSegments>
        </group>

        {showLabel && labelText && (
          <Html
            position={labelWorldPos}
            center
            zIndexRange={[10, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div
              className={`map-3d-label ${theme} ${isHighlightedLabel ? 'highlighted' : ''}`}
            >
              <span className="map-3d-label-main">{labelText}</span>
              {labelSubtext && (
                <span className="map-3d-label-sub">{labelSubtext}</span>
              )}
            </div>
          </Html>
        )}
      </group>
    );
  },
);

MapBlock.displayName = 'MapBlock';

export interface MergedLayerItem {
  id: string;
  regionCode?: string;
  geometry: GeoPolygonGeometry;
}

interface MergedMapLayerProps {
  items: MergedLayerItem[];
  unitH: number;
  regionFilter: RegionFilter;
  regionColors: Record<string, string>;
  dimColor: string;
  borderColor: string;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

const MergedMapLayer: React.FC<MergedMapLayerProps> = React.memo(
  ({
    items,
    unitH,
    regionFilter,
    regionColors,
    dimColor,
    borderColor,
    onSelect,
    onHover,
  }) => {
    const downPos = useRef<[number, number] | null>(null);

    const { mergedMeshGeo, mergedBorderGeo, triRanges, vertMeta } = useMemo(() => {
      const meshParts: THREE.BufferGeometry[] = [];
      const borderParts: THREE.BufferGeometry[] = [];
      const ranges: { start: number; end: number; id: string }[] = [];
      const vMeta: {
        start: number;
        end: number;
        regionCode: string;
        alt: boolean;
      }[] = [];

      let triCursor = 0;
      let vertCursor = 0;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const { extrudeGeometry, borderGeometry } = buildExtrudedGeo(item.geometry);
        const h = unitH * (0.85 + (i % 3) * 0.06);
        extrudeGeometry.scale(1, 1, h);
        borderGeometry.scale(1, 1, h);

        const vertCount = extrudeGeometry.getAttribute('position').count;
        const triCount = vertCount / 3;

        meshParts.push(extrudeGeometry);
        borderParts.push(borderGeometry);
        ranges.push({ start: triCursor, end: triCursor + triCount, id: item.id });
        vMeta.push({
          start: vertCursor,
          end: vertCursor + vertCount,
          regionCode: item.regionCode ?? '2',
          alt: i % 2 === 0,
        });

        triCursor += triCount;
        vertCursor += vertCount;
      }

      const mergedM =
        meshParts.length > 0 ? mergeGeometries(meshParts, false) : new THREE.BufferGeometry();
      const mergedB =
        borderParts.length > 0 ? mergeGeometries(borderParts, false) : new THREE.BufferGeometry();

      for (const g of meshParts) g.dispose();
      for (const g of borderParts) g.dispose();

      if (mergedM && mergedM.getAttribute('position')) {
        const totalVerts = mergedM.getAttribute('position').count;
        mergedM.setAttribute(
          'color',
          new THREE.BufferAttribute(new Float32Array(totalVerts * 3), 3),
        );
      }

      return {
        mergedMeshGeo: mergedM,
        mergedBorderGeo: mergedB,
        triRanges: ranges,
        vertMeta: vMeta,
      };
    }, [items, unitH]);

    useEffect(() => {
      return () => {
        mergedMeshGeo?.dispose();
        mergedBorderGeo?.dispose();
      };
    }, [mergedMeshGeo, mergedBorderGeo]);

    useEffect(() => {
      if (!mergedMeshGeo) return;
      const colorAttr = mergedMeshGeo.getAttribute('color') as
        | THREE.BufferAttribute
        | undefined;
      if (!colorAttr) return;

      const arr = colorAttr.array as Float32Array;
      const tmp = new THREE.Color();
      const dimC = new THREE.Color(dimColor);
      const regionObjMap: Record<string, THREE.Color> = {};
      for (const [k, hex] of Object.entries(regionColors)) {
        regionObjMap[k] = new THREE.Color(hex);
      }

      for (const vm of vertMeta) {
        const inFilter = regionFilter === 'all' || vm.regionCode === regionFilter;
        const base = regionObjMap[vm.regionCode] ?? dimC;
        if (inFilter) {
          tmp.copy(base);
          if (vm.alt) tmp.offsetHSL(0, 0, 0.025);
        } else {
          tmp.copy(dimC);
        }
        for (let v = vm.start; v < vm.end; v++) {
          const baseIdx = v * 3;
          arr[baseIdx] = tmp.r;
          arr[baseIdx + 1] = tmp.g;
          arr[baseIdx + 2] = tmp.b;
        }
      }
      colorAttr.needsUpdate = true;
    }, [mergedMeshGeo, vertMeta, regionFilter, regionColors, dimColor]);

    const findIdFromFace = (faceIndex: number | null | undefined): string | null => {
      if (faceIndex === undefined || faceIndex === null || faceIndex < 0) return null;
      let lo = 0;
      let hi = triRanges.length - 1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        const r = triRanges[mid];
        if (faceIndex < r.start) hi = mid - 1;
        else if (faceIndex >= r.end) lo = mid + 1;
        else return r.id;
      }
      return null;
    };

    if (!mergedMeshGeo || !mergedBorderGeo) return null;

    return (
      <group rotation={[-Math.PI / 2, 0, 0]}>
        <mesh
          geometry={mergedMeshGeo}
          onPointerDown={(e) => {
            e.stopPropagation();
            downPos.current = [e.clientX, e.clientY];
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (e.button !== 0) return;
            if (downPos.current) {
              const dist = Math.hypot(
                e.clientX - downPos.current[0],
                e.clientY - downPos.current[1],
              );
              if (dist > 7) return;
            }
            const id = findIdFromFace(e.faceIndex);
            if (id) onSelect(id);
          }}
          onPointerMove={(e) => {
            e.stopPropagation();
            const id = findIdFromFace(e.faceIndex);
            document.body.style.cursor = id ? 'pointer' : 'auto';
            onHover(id);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'auto';
            onHover(null);
          }}
        >
          <meshStandardMaterial vertexColors roughness={0.54} metalness={0.08} />
        </mesh>
        <lineSegments geometry={mergedBorderGeo}>
          <lineBasicMaterial color={borderColor} transparent opacity={0.45} />
        </lineSegments>
      </group>
    );
  },
);

MergedMapLayer.displayName = 'MergedMapLayer';

interface WorldPlayableBlockProps {
  item: WorldCountryItem;
  isWorldMode: boolean;
  isHovered: boolean;
  showWorldLabel: boolean;
  unitH: number;
  theme: 'dark' | 'light';
  uiLang: 'th' | 'en';
  onHover: (code: CountryCode | null) => void;
  onActivate: (code: Exclude<CountryCode, 'WORLD'>) => void;
}

const WorldPlayableBlock: React.FC<WorldPlayableBlockProps> = React.memo(
  ({
    item,
    isWorldMode,
    isHovered,
    showWorldLabel,
    unitH,
    theme,
    uiLang,
    onHover,
    onActivate,
  }) => {
    const downPos = useRef<[number, number] | null>(null);
    const { extrudeGeometry, borderGeometry } = useMemo(
      () => buildExtrudedGeo(item.geometry, 'WORLD'),
      [item.geometry],
    );

    useEffect(() => {
      return () => {
        extrudeGeometry.dispose();
        borderGeometry.dispose();
      };
    }, [extrudeGeometry, borderGeometry]);

    const pCode = item.playableCode;
    if (!pCode) return null;

    const h = isWorldMode
      ? unitH * (isHovered ? 0.92 : 0.62)
      : unitH * (isHovered ? 0.72 : 0.42);

    const fillHex = isWorldMode
      ? theme === 'dark'
        ? isHovered
          ? '#34D399'
          : '#10B981'
        : isHovered
          ? '#059669'
          : '#34D399'
      : theme === 'dark'
        ? isHovered
          ? '#1F5A4A'
          : '#14332C'
        : isHovered
          ? '#6EE7B7'
          : '#B7E2D2';

    const labelPos = projectToWorld(
      item.centroid[0],
      item.centroid[1],
      h + unitH * 0.65,
      'WORLD',
    );

    return (
      <group>
        <group rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, h]}>
          <mesh
            geometry={extrudeGeometry}
            onPointerDown={(e) => {
              e.stopPropagation();
              downPos.current = [e.clientX, e.clientY];
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (e.button !== 0) return;
              if (downPos.current) {
                const dist = Math.hypot(
                  e.clientX - downPos.current[0],
                  e.clientY - downPos.current[1],
                );
                if (dist > 7) return;
              }
              onActivate(pCode);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
              onHover(pCode);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'auto';
              onHover(null);
            }}
          >
            <meshStandardMaterial
              color={fillHex}
              roughness={0.5}
              metalness={0.08}
              transparent={!isWorldMode}
              opacity={isWorldMode ? 1 : isHovered ? 0.86 : 0.62}
            />
          </mesh>
          <lineSegments geometry={borderGeometry}>
            <lineBasicMaterial
              color={isHovered ? '#FFF7ED' : theme === 'dark' ? '#64748B' : '#475569'}
              transparent
              opacity={isWorldMode ? 0.82 : isHovered ? 0.7 : 0.4}
            />
          </lineSegments>
        </group>

        {(isHovered || (isWorldMode && showWorldLabel)) && (
          <Html
            position={labelPos}
            center
            zIndexRange={[9, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div className={`map-3d-label ${theme} ${isHovered ? 'highlighted' : ''}`}>
              <span className="map-3d-label-main">{item.name[uiLang]}</span>
              <span className="map-3d-label-sub">
                {uiLang === 'th' ? 'คลิกเพื่อเข้าฝึก' : 'Click to Study'}
              </span>
            </div>
          </Html>
        )}
      </group>
    );
  },
);

WorldPlayableBlock.displayName = 'WorldPlayableBlock';

interface WorldHighlightOverlayProps {
  item: WorldCountryItem;
  unitH: number;
  isWorldMode: boolean;
  theme: 'dark' | 'light';
  uiLang: 'th' | 'en';
  comingSoonLabel: string;
}

const WorldHighlightOverlay: React.FC<WorldHighlightOverlayProps> = React.memo(
  ({ item, unitH, isWorldMode, theme, uiLang, comingSoonLabel }) => {
    const { extrudeGeometry, borderGeometry } = useMemo(
      () => buildExtrudedGeo(item.geometry, 'WORLD'),
      [item.geometry],
    );

    useEffect(() => {
      return () => {
        extrudeGeometry.dispose();
        borderGeometry.dispose();
      };
    }, [extrudeGeometry, borderGeometry]);

    const h = unitH * (isWorldMode ? 0.56 : 0.4);
    const labelPos = projectToWorld(
      item.centroid[0],
      item.centroid[1],
      h + unitH * 0.75,
      'WORLD',
    );

    return (
      <group>
        <group rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, h]}>
          <mesh geometry={extrudeGeometry}>
            <meshStandardMaterial
              color={theme === 'dark' ? '#3B4D63' : '#94A3B8'}
              emissive="#F59E0B"
              emissiveIntensity={0.18}
              roughness={0.55}
            />
          </mesh>
          <lineSegments geometry={borderGeometry}>
            <lineBasicMaterial color="#FBBF24" transparent opacity={0.9} />
          </lineSegments>
        </group>
        <Html
          position={labelPos}
          center
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className={`map-3d-label ${theme} highlighted coming-soon-pill`}>
            <span className="map-3d-label-main">
              {item.name[uiLang]} ({uiLang === 'th' ? item.name.en : item.name.th})
            </span>
            <span className="map-3d-label-sub">{comingSoonLabel}</span>
          </div>
        </Html>
      </group>
    );
  },
);

WorldHighlightOverlay.displayName = 'WorldHighlightOverlay';

interface WorldAtlasLayerProps {
  countries: WorldCountryItem[];
  activeCountry: CountryCode;
  showHome: boolean;
  showLabels: boolean;
  unitH: number;
  theme: 'dark' | 'light';
  uiLang: 'th' | 'en';
  neighborHovered: CountryCode | null;
  hoveredComingSoon: WorldCountryItem | null;
  selectedComingSoon: WorldCountryItem | null;
  onHoverPlayable: (code: CountryCode | null) => void;
  onActivatePlayable: (code: Exclude<CountryCode, 'WORLD'>) => void;
  onHoverComingSoon: (item: WorldCountryItem | null) => void;
  onSelectComingSoon: (item: WorldCountryItem | null) => void;
}

const WorldAtlasLayer: React.FC<WorldAtlasLayerProps> = React.memo(
  ({
    countries,
    activeCountry,
    showHome,
    showLabels,
    unitH,
    theme,
    uiLang,
    neighborHovered,
    hoveredComingSoon,
    selectedComingSoon,
    onHoverPlayable,
    onActivatePlayable,
    onHoverComingSoon,
    onSelectComingSoon,
  }) => {
    const downPos = useRef<[number, number] | null>(null);
    const isWorldMode = activeCountry === 'WORLD';

    const playableCountries = useMemo(
      () =>
        countries.filter(
          (c) => c.playableCode && (isWorldMode || c.playableCode !== activeCountry),
        ),
      [countries, isWorldMode, activeCountry],
    );

    const comingSoonCountries = useMemo(
      () => countries.filter((c) => !c.playableCode),
      [countries],
    );

    const { mergedSoonMesh, mergedSoonBorder, triRanges } = useMemo(() => {
      const meshes: THREE.BufferGeometry[] = [];
      const borders: THREE.BufferGeometry[] = [];
      const ranges: { start: number; end: number; item: WorldCountryItem }[] = [];
      let triCursor = 0;

      for (const c of comingSoonCountries) {
        const { extrudeGeometry, borderGeometry } = buildExtrudedGeo(c.geometry, 'WORLD');
        const vertCount = extrudeGeometry.getAttribute('position').count;
        const triCount = vertCount / 3;
        meshes.push(extrudeGeometry);
        borders.push(borderGeometry);
        ranges.push({ start: triCursor, end: triCursor + triCount, item: c });
        triCursor += triCount;
      }

      const m = meshes.length > 0 ? mergeGeometries(meshes, false) : null;
      const b = borders.length > 0 ? mergeGeometries(borders, false) : null;
      for (const g of meshes) g.dispose();
      for (const g of borders) g.dispose();
      return { mergedSoonMesh: m, mergedSoonBorder: b, triRanges: ranges };
    }, [comingSoonCountries]);

    useEffect(() => {
      return () => {
        mergedSoonMesh?.dispose();
        mergedSoonBorder?.dispose();
      };
    }, [mergedSoonMesh, mergedSoonBorder]);

    const graticuleGeo = useMemo(() => {
      const pts: number[] = [];
      for (let lat = -60; lat <= 75; lat += 30) {
        const [x1, y1] = projectLonLat(-180, lat, 'WORLD');
        const [x2, y2] = projectLonLat(180, lat, 'WORLD');
        pts.push(x1, -0.02, -y1, x2, -0.02, -y2);
      }
      for (let lon = -180; lon <= 180; lon += 30) {
        const [x1, y1] = projectLonLat(lon, -60, 'WORLD');
        const [x2, y2] = projectLonLat(lon, 82, 'WORLD');
        pts.push(x1, -0.02, -y1, x2, -0.02, -y2);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      return g;
    }, []);

    useEffect(() => {
      return () => graticuleGeo.dispose();
    }, [graticuleGeo]);

    const findCountryFromFace = (
      faceIndex: number | null | undefined,
    ): WorldCountryItem | null => {
      if (faceIndex === undefined || faceIndex === null || faceIndex < 0) return null;
      let lo = 0;
      let hi = triRanges.length - 1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        const r = triRanges[mid];
        if (faceIndex < r.start) hi = mid - 1;
        else if (faceIndex >= r.end) lo = mid + 1;
        else return r.item;
      }
      return null;
    };

    const soonH = unitH * (isWorldMode ? 0.3 : 0.24);
    const soonFill = theme === 'dark' ? '#152232' : '#CBD5E1';
    const soonBorder = theme === 'dark' ? '#334155' : '#94A3B8';
    const activeSoon = !showHome ? (hoveredComingSoon ?? selectedComingSoon) : null;
    const t = translations[uiLang];

    return (
      <group>
        {/* Subtle Global Cartographic Graticule */}
        <lineSegments geometry={graticuleGeo}>
          <lineBasicMaterial
            color={theme === 'dark' ? '#1E3A5F' : '#94A3B8'}
            transparent
            opacity={isWorldMode || showHome ? 0.28 : 0.14}
          />
        </lineSegments>

        {/* All 170 Coming Soon Countries (Single Batched Draw Call + Exact Raycast) */}
        {mergedSoonMesh && mergedSoonBorder && (
          <group rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, soonH]}>
            <mesh
              geometry={mergedSoonMesh}
              onPointerDown={(e) => {
                if (showHome) return;
                e.stopPropagation();
                downPos.current = [e.clientX, e.clientY];
              }}
              onClick={(e) => {
                if (showHome) return;
                e.stopPropagation();
                if (e.button !== 0) return;
                if (downPos.current) {
                  const dist = Math.hypot(
                    e.clientX - downPos.current[0],
                    e.clientY - downPos.current[1],
                  );
                  if (dist > 7) return;
                }
                const hit = findCountryFromFace(e.faceIndex);
                if (hit) onSelectComingSoon(hit);
              }}
              onPointerMove={(e) => {
                if (showHome) return;
                e.stopPropagation();
                const hit = findCountryFromFace(e.faceIndex);
                document.body.style.cursor = hit ? 'pointer' : 'auto';
                onHoverComingSoon(hit);
              }}
              onPointerOut={(e) => {
                if (showHome) return;
                e.stopPropagation();
                document.body.style.cursor = 'auto';
                onHoverComingSoon(null);
              }}
            >
              <meshStandardMaterial
                color={soonFill}
                roughness={0.85}
                metalness={0.04}
                transparent={!isWorldMode && !showHome}
                opacity={isWorldMode || showHome ? 0.92 : 0.52}
              />
            </mesh>
            <lineSegments geometry={mergedSoonBorder}>
              <lineBasicMaterial
                color={soonBorder}
                transparent
                opacity={isWorldMode || showHome ? 0.55 : 0.28}
              />
            </lineSegments>
          </group>
        )}

        {/* Active Hover / Selected Coming Soon Country Highlight */}
        {activeSoon && (
          <WorldHighlightOverlay
            item={activeSoon}
            unitH={unitH}
            isWorldMode={isWorldMode}
            theme={theme}
            uiLang={uiLang}
            comingSoonLabel={t.comingSoonLong}
          />
        )}

        {/* Playable Countries (Interactive World Jump Targets) */}
        {playableCountries.map((c) => (
          <WorldPlayableBlock
            key={c.code}
            item={c}
            isWorldMode={isWorldMode}
            isHovered={!showHome && neighborHovered === c.playableCode}
            showWorldLabel={!showHome && showLabels}
            unitH={unitH}
            theme={theme}
            uiLang={uiLang}
            onHover={onHoverPlayable}
            onActivate={onActivatePlayable}
          />
        ))}
      </group>
    );
  },
);

WorldAtlasLayer.displayName = 'WorldAtlasLayer';

interface CityBeaconProps {
  city: CityItem;
  country: CountryCode;
  unitH: number;
  theme: 'dark' | 'light';
  uiLang: 'th' | 'en';
  mode: 'explore' | 'locate' | 'recall';
  isHovered: boolean;
  isParentSelected: boolean;
  isParentHovered: boolean;
  isSolved: boolean;
  isRevealed: boolean;
  showLabels: boolean;
  diamondGeo: THREE.OctahedronGeometry;
  haloGeo: THREE.TorusGeometry;
  collarGeo: THREE.RingGeometry;
  spireGeo: THREE.CylinderGeometry;
  onHoverCity: (id: string | null) => void;
  onSelectCityParent: (parentCode: string) => void;
}

const CityBeacon: React.FC<CityBeaconProps> = React.memo(
  ({
    city,
    country,
    unitH,
    theme,
    uiLang,
    mode,
    isHovered,
    isParentSelected,
    isParentHovered,
    isSolved,
    isRevealed,
    showLabels,
    diamondGeo,
    haloGeo,
    collarGeo,
    spireGeo,
    onHoverCity,
    onSelectCityParent,
  }) => {
    const downPos = useRef<[number, number] | null>(null);
    const crystalGroupRef = useRef<THREE.Group>(null);

    const active = isHovered || (mode === 'explore' && isParentSelected);
    const scaleUnit = unitH * (isHovered ? 0.68 : active ? 0.6 : 0.48);
    const spireHeight = unitH * (active ? 1.45 : 1.05);
    const baseHeight = unitH * 1.42;
    const beaconHeight = baseHeight + spireHeight + scaleUnit * 0.72;

    const beaconPos = projectToWorld(city.lonLat[0], city.lonLat[1], beaconHeight, country);
    const spirePos = projectToWorld(
      city.lonLat[0],
      city.lonLat[1],
      baseHeight + spireHeight * 0.5,
      country,
    );
    const collarPos = projectToWorld(
      city.lonLat[0],
      city.lonLat[1],
      baseHeight + 0.02,
      country,
    );
    const labelPos = projectToWorld(
      city.lonLat[0],
      city.lonLat[1],
      beaconHeight + scaleUnit * 1.75,
      country,
    );

    const crystalColor = active
      ? '#FBBF24'
      : isSolved
        ? '#10B981'
        : isRevealed
          ? '#F59E0B'
          : '#F97316';

    const haloColor = active
      ? '#FFF7ED'
      : isSolved
        ? '#6EE7B7'
        : theme === 'dark'
          ? '#14B8A6'
          : '#0F766E';

    const collarColor = active
      ? '#FBBF24'
      : isSolved
        ? '#34D399'
        : theme === 'dark'
          ? '#38BDF8'
          : '#0284C7';

    const spireColor = active
      ? '#FDBA74'
      : theme === 'dark'
        ? '#94A3B8'
        : '#475569';

    useFrame((state, delta) => {
      if (!crystalGroupRef.current) return;
      crystalGroupRef.current.rotation.y += delta * (active ? 1.85 : 0.75);
      const bob = Math.sin(state.clock.elapsedTime * 2.2 + city.lonLat[0]) * (unitH * 0.08);
      crystalGroupRef.current.position.y = beaconPos[1] + bob;
    });

    const displayLabel =
      mode === 'explore'
        ? isHovered || (showLabels && !isParentSelected && !isParentHovered)
        : isHovered && (isSolved || isRevealed);

    return (
      <group>
        {/* Hexagonal ground target pad */}
        <mesh
          geometry={collarGeo}
          position={collarPos}
          rotation={[-Math.PI / 2, 0, Math.PI / 6]}
          scale={[scaleUnit * 1.25, scaleUnit * 1.25, 1]}
        >
          <meshStandardMaterial
            color={collarColor}
            emissive={collarColor}
            emissiveIntensity={active ? 0.5 : 0.25}
            roughness={0.35}
            transparent
            opacity={active ? 0.92 : 0.72}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Tapered hexagonal steel spire */}
        <mesh
          geometry={spireGeo}
          position={spirePos}
          scale={[scaleUnit, spireHeight, scaleUnit]}
        >
          <meshStandardMaterial
            color={spireColor}
            roughness={0.42}
            metalness={0.35}
          />
        </mesh>

        {/* Rotating faceted octahedron crystal + hexagonal halo */}
        <group ref={crystalGroupRef} position={beaconPos}>
          <mesh
            geometry={diamondGeo}
            scale={[scaleUnit * 0.85, scaleUnit * 1.18, scaleUnit * 0.85]}
            onPointerDown={(e) => {
              e.stopPropagation();
              downPos.current = [e.clientX, e.clientY];
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (e.button !== 0) return;
              if (downPos.current) {
                const dist = Math.hypot(
                  e.clientX - downPos.current[0],
                  e.clientY - downPos.current[1],
                );
                if (dist > 7) return;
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
              color={crystalColor}
              emissive={crystalColor}
              emissiveIntensity={active ? 0.5 : isSolved ? 0.36 : 0.24}
              roughness={0.24}
              metalness={0.28}
              flatShading
            />
          </mesh>

          <mesh
            geometry={haloGeo}
            rotation={[Math.PI / 2.25, 0, 0]}
            scale={[scaleUnit * 0.96, scaleUnit * 0.96, scaleUnit * 0.96]}
          >
            <meshStandardMaterial
              color={haloColor}
              emissive={haloColor}
              emissiveIntensity={active ? 0.45 : 0.22}
              roughness={0.3}
              metalness={0.4}
              flatShading
            />
          </mesh>
        </group>

        {displayLabel && (
          <Html
            position={labelPos}
            center
            zIndexRange={[11, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div className={`city-3d-label ${theme} ${active ? 'active' : ''}`}>
              {city.isCapital && <span className="city-star">◆</span>}
              <span>{uiLang === 'th' ? city.name.th : city.name.en}</span>
            </div>
          </Html>
        )}
      </group>
    );
  },
);

CityBeacon.displayName = 'CityBeacon';

interface CityMarkersLayerProps {
  cities: CityItem[];
  country: CountryCode;
  unitH: number;
  theme: 'dark' | 'light';
  uiLang: 'th' | 'en';
  mode: 'explore' | 'locate' | 'recall';
  showLabels: boolean;
  selectedParentId: string | null;
  hoveredParentId: string | null;
  hoveredCityId: string | null;
  solvedParentIds: Set<string>;
  revealedParentIds: Set<string>;
  onHoverCity: (id: string | null) => void;
  onSelectCityParent: (parentCode: string) => void;
}

const CityMarkersLayer: React.FC<CityMarkersLayerProps> = React.memo(
  ({
    cities,
    country,
    unitH,
    theme,
    uiLang,
    mode,
    showLabels,
    selectedParentId,
    hoveredParentId,
    hoveredCityId,
    solvedParentIds,
    revealedParentIds,
    onHoverCity,
    onSelectCityParent,
  }) => {
    const diamondGeo = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
    const haloGeo = useMemo(() => new THREE.TorusGeometry(1.18, 0.12, 6, 6), []);
    const collarGeo = useMemo(() => new THREE.RingGeometry(0.62, 1.05, 6), []);
    const spireGeo = useMemo(() => new THREE.CylinderGeometry(0.15, 0.04, 1, 6), []);

    useEffect(() => {
      return () => {
        diamondGeo.dispose();
        haloGeo.dispose();
        collarGeo.dispose();
        spireGeo.dispose();
      };
    }, [diamondGeo, haloGeo, collarGeo, spireGeo]);

    if (cities.length === 0) return null;

    return (
      <group>
        {cities.map((city) => (
          <CityBeacon
            key={city.id}
            city={city}
            country={country}
            unitH={unitH}
            theme={theme}
            uiLang={uiLang}
            mode={mode}
            isHovered={hoveredCityId === city.id}
            isParentSelected={selectedParentId === city.parentCode}
            isParentHovered={hoveredParentId === city.parentCode}
            isSolved={solvedParentIds.has(city.parentCode)}
            isRevealed={revealedParentIds.has(city.parentCode)}
            showLabels={showLabels}
            diamondGeo={diamondGeo}
            haloGeo={haloGeo}
            collarGeo={collarGeo}
            spireGeo={spireGeo}
            onHoverCity={onHoverCity}
            onSelectCityParent={onSelectCityParent}
          />
        ))}
      </group>
    );
  },
);

CityMarkersLayer.displayName = 'CityMarkersLayer';

const CameraRig: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const cameraPreset = useTerraStore((s) => s.cameraPreset);
  const showHome = useTerraStore((s) => s.showHome);

  const isFlying = useRef(false);
  const goalPos = useRef(new THREE.Vector3(...cameraPreset.position));
  const goalTarget = useRef(new THREE.Vector3(...cameraPreset.target));

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (showHome) {
      cam.clearViewOffset();
    } else if (size.width > 768) {
      const shiftX = -Math.round(Math.min(180, size.width * 0.145));
      cam.setViewOffset(size.width, size.height, shiftX, 0, size.width, size.height);
    } else {
      cam.setViewOffset(size.width, size.height, 0, 14, size.width, size.height);
    }
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height, showHome]);

  useEffect(() => {
    goalPos.current.set(...cameraPreset.position);
    goalTarget.current.set(...cameraPreset.target);
    isFlying.current = true;
  }, [cameraPreset]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    if (showHome) {
      controlsRef.current.update();
      return;
    }
    if (!isFlying.current) return;
    const alpha = Math.min(1, delta * 5.8);
    camera.position.lerp(goalPos.current, alpha);
    controlsRef.current.target.lerp(goalTarget.current, alpha);
    controlsRef.current.update();

    const convergeEps = Math.max(0.05, cameraPreset.span * 0.002);
    if (
      camera.position.distanceTo(goalPos.current) < convergeEps &&
      controlsRef.current.target.distanceTo(goalTarget.current) < convergeEps
    ) {
      isFlying.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      screenSpacePanning={false}
      autoRotate={showHome}
      autoRotateSpeed={0.5}
      minDistance={0.35}
      maxDistance={7200}
      minPolarAngle={0.1}
      maxPolarAngle={Math.PI / 2.22}
      rotateSpeed={0.75}
      zoomSpeed={1.0}
      panSpeed={0.95}
      onStart={() => {
        isFlying.current = false;
      }}
      mouseButtons={{
        LEFT: THREE.MOUSE.PAN,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.ROTATE,
      }}
      touches={{
        ONE: THREE.TOUCH.PAN,
        TWO: THREE.TOUCH.DOLLY_ROTATE,
      }}
    />
  );
};

const SceneContent: React.FC = () => {
  const country = useTerraStore((s) => s.country);
  const thailandData = useTerraStore((s) => s.thailandData);
  const allDistrictsData = useTerraStore((s) => s.allDistrictsData);
  const allSubdistrictsData = useTerraStore((s) => s.allSubdistrictsData);
  const laosData = useTerraStore((s) => s.laosData);
  const myanmarData = useTerraStore((s) => s.myanmarData);
  const chinaData = useTerraStore((s) => s.chinaData);
  const brazilData = useTerraStore((s) => s.brazilData);
  const usaData = useTerraStore((s) => s.usaData);
  const japanData = useTerraStore((s) => s.japanData);
  const ukData = useTerraStore((s) => s.ukData);
  const franceData = useTerraStore((s) => s.franceData);
  const spainData = useTerraStore((s) => s.spainData);
  const canadaData = useTerraStore((s) => s.canadaData);
  const australiaData = useTerraStore((s) => s.australiaData);
  const russiaData = useTerraStore((s) => s.russiaData);
  const worldData = useTerraStore((s) => s.worldData);
  const activeProvince = useTerraStore((s) => s.activeProvince);
  const theme = useTerraStore((s) => s.theme);
  const uiLang = useTerraStore((s) => s.uiLang);
  const hoveredCityId = useTerraStore((s) => s.hoveredCityId);
  const setHoveredCityId = useTerraStore((s) => s.setHoveredCityId);
  const mode = useTerraStore((s) => s.mode);
  const scope = useTerraStore((s) => s.scope);
  const regionFilter = useTerraStore((s) => s.regionFilter);
  const focusedProvinceCode = useTerraStore((s) => s.focusedProvinceCode);
  const focusedDistrictCode = useTerraStore((s) => s.focusedDistrictCode);
  const selectedId = useTerraStore((s) => s.selectedId);
  const hoveredId = useTerraStore((s) => s.hoveredId);
  const neighborHovered = useTerraStore((s) => s.neighborHovered);
  const hoveredComingSoon = useTerraStore((s) => s.hoveredComingSoon);
  const selectedComingSoon = useTerraStore((s) => s.selectedComingSoon);
  const showHome = useTerraStore((s) => s.showHome);
  const showLabels = useTerraStore((s) => s.showLabels);
  const showMastery = useTerraStore((s) => s.showMastery);
  const locateQueue = useTerraStore((s) => s.locateQueue);
  const locateIndex = useTerraStore((s) => s.locateIndex);
  const locateCorrectIds = useTerraStore((s) => s.locateCorrectIds);
  const locateWrongFlashId = useTerraStore((s) => s.locateWrongFlashId);
  const locateHintActive = useTerraStore((s) => s.locateHintActive);
  const recallFoundIds = useTerraStore((s) => s.recallFoundIds);
  const recallRevealedIds = useTerraStore((s) => s.recallRevealedIds);
  const progress = useTerraStore((s) => s.progress);
  const cameraPreset = useTerraStore((s) => s.cameraPreset);
  const setSelectedId = useTerraStore((s) => s.setSelectedId);
  const setHoveredId = useTerraStore((s) => s.setHoveredId);
  const setNeighborHovered = useTerraStore((s) => s.setNeighborHovered);
  const setHoveredComingSoon = useTerraStore((s) => s.setHoveredComingSoon);
  const selectComingSoonCountry = useTerraStore((s) => s.selectComingSoonCountry);
  const setCountry = useTerraStore((s) => s.setCountry);
  const submitLocateClick = useTerraStore((s) => s.submitLocateClick);
  const getCurrentProgressKey = useTerraStore((s) => s.getCurrentProgressKey);

  const effectiveScope =
    country === 'US'
      ? scope === 'capitals'
        ? 'capitals'
        : 'provinces'
      : country === 'JP' ||
          country === 'MM' ||
          country === 'CN' ||
          country === 'BR' ||
          country === 'GB' ||
          country === 'FR' ||
          country === 'ES' ||
          country === 'RU' ||
          country === 'CA' ||
          country === 'AU' ||
          country === 'WORLD'
        ? 'provinces'
        : scope;
  const isProvinceLikeScope =
    country !== 'WORLD' &&
    (effectiveScope === 'provinces' || effectiveScope === 'capitals');
  const isUsCapitalsMode = country === 'US' && effectiveScope === 'capitals';
  const unitH = Math.max(0.035, cameraPreset.span * 0.022);

  const subdistrictMap = useMemo(() => {
    const map = new Map<string, { th: string; en: string }>();
    if (focusedProvinceCode && activeProvince) {
      for (const s of activeProvince.subdistricts) {
        map.set(s.code, s.name);
      }
    } else if (allSubdistrictsData) {
      for (const s of allSubdistrictsData.subdistricts) {
        map.set(s.code, s.name);
      }
    }
    return map;
  }, [focusedProvinceCode, activeProvince, allSubdistrictsData]);

  const currentTargetCode =
    mode === 'locate' && locateIndex < locateQueue.length
      ? locateQueue[locateIndex]
      : null;

  const hintMatchId = useMemo(() => {
    if (!locateHintActive || !currentTargetCode) return null;
    if (isProvinceLikeScope || effectiveScope === 'districts') {
      return currentTargetCode;
    }
    if (focusedProvinceCode && activeProvince) {
      const sub = activeProvince.subdistricts.find(
        (s) => s.code === currentTargetCode,
      );
      return sub?.shapeId ?? null;
    }
    if (allSubdistrictsData) {
      const sub = allSubdistrictsData.subdistricts.find(
        (s) => s.code === currentTargetCode,
      );
      return sub?.shapeId ?? null;
    }
    return null;
  }, [
    locateHintActive,
    currentTargetCode,
    isProvinceLikeScope,
    effectiveScope,
    focusedProvinceCode,
    activeProvince,
    allSubdistrictsData,
  ]);

  const progKey = getCurrentProgressKey();
  const levelProg = progress[progKey] ?? { locateDone: [], recallDone: [] };
  const locateDoneSet = useMemo(
    () => new Set(levelProg.locateDone),
    [levelProg.locateDone],
  );
  const recallDoneSet = useMemo(
    () => new Set(levelProg.recallDone),
    [levelProg.recallDone],
  );

  const handleSelect = (id: string) => {
    if (mode === 'locate') {
      submitLocateClick(id);
    } else {
      setSelectedId(id === selectedId ? null : id);
    }
  };

  const handleSelectCityParent = (parentCode: string) => {
    if (mode === 'locate') {
      submitLocateClick(parentCode);
    } else if (mode === 'explore') {
      setSelectedId(parentCode === selectedId ? null : parentCode);
    }
  };

  const palette = useMemo(
    () =>
      theme === 'dark'
        ? {
            regionColors: {
              '1': '#1B3B48',
              '2': '#1D4D58',
              '3': '#1C3F3D',
              '4': '#1E344D',
              '5': '#223647',
              '6': '#184454',
              '7': '#1B404C',
              '8': '#1D354F',
            } as Record<string, string>,
            dim: '#121E2A',
            baseA: '#1E3A4C',
            baseB: '#1A4552',
            hover: '#14B8A6',
            selected: '#F97316',
            correct: '#10B981',
            revealed: '#F59E0B',
            wrong: '#EF4444',
            hint: '#FB923C',
            border: '#64748B',
            borderActive: '#FFF7ED',
            floor: '#0B121C',
          }
        : {
            regionColors: {
              '1': '#B8D4D8',
              '2': '#A7D7D2',
              '3': '#BFE0CE',
              '4': '#C4D5E6',
              '5': '#CBD5E1',
              '6': '#B2D5E0',
              '7': '#B7E0D8',
              '8': '#C9D2E8',
            } as Record<string, string>,
            dim: '#D5DEE8',
            baseA: '#CBD5E1',
            baseB: '#B8D4D6',
            hover: '#0D9488',
            selected: '#EA580C',
            correct: '#059669',
            revealed: '#D97706',
            wrong: '#DC2626',
            hint: '#F97316',
            border: '#64748B',
            borderActive: '#0F172A',
            floor: '#E6ECF2',
          },
    [theme],
  );

  const provinceList = useMemo(
    () =>
      getActiveProvinceList({
        country,
        thailandData,
        laosData,
        myanmarData,
        chinaData,
        brazilData,
        usaData,
        japanData,
        ukData,
        franceData,
        spainData,
        canadaData,
        australiaData,
        russiaData,
      }),
    [
      country,
      thailandData,
      laosData,
      myanmarData,
      chinaData,
      brazilData,
      usaData,
      japanData,
      ukData,
      franceData,
      spainData,
      canadaData,
      australiaData,
      russiaData,
    ],
  );

  const capitalByParentMap = useMemo(() => {
    const map = new Map<string, CityItem>();
    if (isUsCapitalsMode) {
      for (const c of usaData.cities) {
        map.set(c.parentCode, c);
      }
    }
    return map;
  }, [isUsCapitalsMode, usaData.cities]);

  const solvedParentIds = useMemo(() => {
    if (mode === 'locate') return new Set(locateCorrectIds);
    if (mode === 'recall') return new Set(recallFoundIds);
    return new Set<string>();
  }, [mode, locateCorrectIds, recallFoundIds]);

  const revealedParentIds = useMemo(
    () => (mode === 'recall' ? new Set(recallRevealedIds) : new Set<string>()),
    [mode, recallRevealedIds],
  );

  const visibleCities = useMemo(() => {
    if (showHome || !isUsCapitalsMode) return [];
    const raw = getActiveCityList({ country, scope, usaData });
    if (regionFilter !== 'all') {
      const allowedParents = new Set(
        provinceList
          .filter((p) => p.regionCode === regionFilter)
          .map((p) => p.code),
      );
      return raw.filter((c) => allowedParents.has(c.parentCode));
    }
    return raw;
  }, [showHome, isUsCapitalsMode, country, scope, usaData, regionFilter, provinceList]);

  // Full country district list (respecting regionFilter when not focused on 1 province)
  const districtList = useMemo(
    () =>
      getActiveDistrictList({
        country,
        focusedProvinceCode,
        activeProvince,
        regionFilter: 'all',
        allDistrictsData,
        laosData,
      }),
    [country, focusedProvinceCode, activeProvince, allDistrictsData, laosData],
  );

  const mergedDistrictItems: MergedLayerItem[] = useMemo(
    () =>
      allDistrictsData.districts.map((d) => ({
        id: d.code,
        regionCode: d.regionCode,
        geometry: d.geometry,
      })),
    [allDistrictsData.districts],
  );

  const mergedSubdistrictItems: MergedLayerItem[] = useMemo(() => {
    if (!allSubdistrictsData) return [];
    return allSubdistrictsData.shapes.map((s) => ({
      id: s.shapeId,
      regionCode: s.regionCode,
      geometry: s.geometry,
    }));
  }, [allSubdistrictsData]);

  // Highlighted overlay items for national merged layers (districts / subdistricts)
  const nationalDistrictOverlays = useMemo(() => {
    if (scope !== 'districts' || focusedProvinceCode || country !== 'TH') return [];
    const correctSet = new Set(locateCorrectIds);
    const foundSet = new Set(recallFoundIds);
    const revSet = new Set(recallRevealedIds);

    return allDistrictsData.districts.filter((d) => {
      const isActive =
        d.code === selectedId ||
        d.code === hoveredId ||
        d.code === locateWrongFlashId ||
        (mode === 'locate' && (correctSet.has(d.code) || hintMatchId === d.code)) ||
        (mode === 'recall' && (foundSet.has(d.code) || revSet.has(d.code)));
      return isActive;
    });
  }, [
    scope,
    focusedProvinceCode,
    country,
    allDistrictsData.districts,
    selectedId,
    hoveredId,
    locateWrongFlashId,
    mode,
    locateCorrectIds,
    hintMatchId,
    recallFoundIds,
    recallRevealedIds,
  ]);

  const nationalSubdistrictOverlays = useMemo(() => {
    if (
      scope !== 'subdistricts' ||
      focusedProvinceCode ||
      country !== 'TH' ||
      !allSubdistrictsData
    ) {
      return [];
    }
    const correctSet = new Set(locateCorrectIds);
    const foundSet = new Set(recallFoundIds);
    const revSet = new Set(recallRevealedIds);

    return allSubdistrictsData.shapes.filter((s) => {
      return (
        s.shapeId === selectedId ||
        s.shapeId === hoveredId ||
        s.shapeId === locateWrongFlashId ||
        (mode === 'locate' &&
          (s.shapeId === hintMatchId || s.codes.some((c) => correctSet.has(c)))) ||
        (mode === 'recall' &&
          s.codes.some((c) => foundSet.has(c) || revSet.has(c)))
      );
    });
  }, [
    scope,
    focusedProvinceCode,
    country,
    allSubdistrictsData,
    selectedId,
    hoveredId,
    locateWrongFlashId,
    mode,
    hintMatchId,
    locateCorrectIds,
    recallFoundIds,
    recallRevealedIds,
  ]);

  const subdistrictsActiveList = useMemo(
    () =>
      getActiveSubdistrictList({
        country,
        focusedProvinceCode,
        focusedDistrictCode,
        activeProvince,
        regionFilter,
        allSubdistrictsData,
      }),
    [
      country,
      focusedProvinceCode,
      focusedDistrictCode,
      activeProvince,
      regionFilter,
      allSubdistrictsData,
    ],
  );

  // Render full 3D World Atlas across Earth unless focused deeply into one province/district
  const showWorldAtlas = showHome || (!focusedProvinceCode && !focusedDistrictCode);

  return (
    <>
      <color attach="background" args={[palette.floor]} />

      <ambientLight intensity={theme === 'dark' ? 0.68 : 0.88} />
      <directionalLight
        position={[180, 320, 160]}
        intensity={theme === 'dark' ? 1.2 : 1.0}
      />
      <directionalLight
        position={[-150, 200, -140]}
        intensity={theme === 'dark' ? 0.45 : 0.35}
        color="#38BDF8"
      />

      {/* Wide Global Ocean Stage Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-144, -0.05, 0]} receiveShadow>
        <planeGeometry args={[10000, 5600]} />
        <meshStandardMaterial
          color={theme === 'dark' ? '#0C1623' : '#DCE6F0'}
          roughness={0.95}
          metalness={0.05}
        />
      </mesh>

      {/* UNIFIED 3D WORLD ATLAS (7 Playable Countries + 170 Coming Soon Countries) */}
      {showWorldAtlas && (
        <WorldAtlasLayer
          countries={worldData.countries}
          activeCountry={showHome ? 'WORLD' : country}
          showHome={showHome}
          showLabels={showLabels}
          unitH={unitH}
          theme={theme}
          uiLang={uiLang}
          neighborHovered={neighborHovered}
          hoveredComingSoon={hoveredComingSoon}
          selectedComingSoon={selectedComingSoon}
          onHoverPlayable={setNeighborHovered}
          onActivatePlayable={(c) => setCountry(c, 'all')}
          onHoverComingSoon={setHoveredComingSoon}
          onSelectComingSoon={(item) => selectComingSoonCountry(item, false)}
        />
      )}

      {/* LEVEL 1: PROVINCES / STATES / PREFECTURES / US CAPITALS */}
      {isProvinceLikeScope &&
        provinceList.map((prov, idx) => {
          const inFilter =
            regionFilter === 'all' || prov.regionCode === regionFilter;
          const isHovered = hoveredId === prov.code;
          const isSelected = selectedId === prov.code;
          const isWrong = locateWrongFlashId === prov.code;
          const isLocateCorrect =
            mode === 'locate' && locateCorrectIds.includes(prov.code);
          const isRecallFound =
            mode === 'recall' && recallFoundIds.includes(prov.code);
          const isRecallRevealed =
            mode === 'recall' && recallRevealedIds.includes(prov.code);
          const isHinted = mode === 'locate' && hintMatchId === prov.code;

          let color = palette.regionColors[prov.regionCode] ?? palette.baseA;
          let targetHeight = unitH * (0.9 + (idx % 3) * 0.08);

          if (showMastery && mode === 'explore') {
            if (locateDoneSet.has(prov.code) && recallDoneSet.has(prov.code)) {
              targetHeight = unitH * 2.1;
              color = palette.correct;
            } else if (
              locateDoneSet.has(prov.code) ||
              recallDoneSet.has(prov.code)
            ) {
              targetHeight = unitH * 1.55;
              color = palette.hover;
            }
          }

          if (isLocateCorrect || isRecallFound) {
            color = palette.correct;
            targetHeight = unitH * 1.9;
          } else if (isRecallRevealed) {
            color = palette.revealed;
            targetHeight = unitH * 1.5;
          }

          if (isHinted) {
            color = palette.hint;
            targetHeight = unitH * 1.7;
          }
          if (isSelected && mode === 'explore') {
            color = palette.selected;
            targetHeight = unitH * 2.1;
          } else if (isHovered && inFilter) {
            color =
              isLocateCorrect || isRecallFound ? palette.correct : palette.hover;
            targetHeight = Math.max(targetHeight, unitH * 1.45) + unitH * 0.3;
          }
          if (isWrong) {
            color = palette.wrong;
            targetHeight = unitH * 1.35;
          }

          const cap = isUsCapitalsMode ? capitalByParentMap.get(prov.code) : undefined;
          const allowLabel =
            mode === 'explore'
              ? isUsCapitalsMode
                ? isSelected || isHovered
                : showLabels || isSelected || isHovered
              : isLocateCorrect || isRecallFound || isRecallRevealed;

          const labelMain = cap
            ? uiLang === 'th'
              ? `${cap.name.th}, ${prov.name.th}`
              : `${cap.name.en}, ${prov.name.en}`
            : uiLang === 'th'
              ? prov.name.th
              : prov.name.en;
          const labelSub =
            isSelected || isHovered
              ? cap
                ? uiLang === 'th'
                  ? `${cap.name.en}, ${prov.name.en}`
                  : `${cap.name.th}, ${prov.name.th}`
                : uiLang === 'th'
                  ? prov.name.en
                  : prov.name.th
              : undefined;

          return (
            <MapBlock
              key={prov.code}
              id={prov.code}
              country={country}
              geometry={prov.geometry}
              centroid={prov.centroid}
              targetHeight={inFilter ? targetHeight : unitH * 0.45}
              targetColor={color}
              borderColor={
                isSelected || isHovered ? palette.borderActive : palette.border
              }
              dimmed={!inFilter}
              labelText={labelMain}
              labelSubtext={labelSub}
              showLabel={inFilter && allowLabel}
              isHighlightedLabel={isSelected || isHovered}
              theme={theme}
              onSelect={handleSelect}
              onHover={setHoveredId}
            />
          );
        })}

      {/* LEVEL 2A: NATIONAL THAILAND 928 DISTRICTS (MERGED 2-DRAW-CALL LAYER + HIGHLIGHTS) */}
      {scope === 'districts' && !focusedProvinceCode && country === 'TH' && (
        <>
          <MergedMapLayer
            items={mergedDistrictItems}
            unitH={unitH}
            regionFilter={regionFilter}
            regionColors={palette.regionColors}
            dimColor={palette.dim}
            borderColor={palette.border}
            onSelect={handleSelect}
            onHover={setHoveredId}
          />
          {nationalDistrictOverlays.map((dist) => {
            const isHovered = hoveredId === dist.code;
            const isSelected = selectedId === dist.code;
            const isWrong = locateWrongFlashId === dist.code;
            const isLocateCorrect =
              mode === 'locate' && locateCorrectIds.includes(dist.code);
            const isRecallFound =
              mode === 'recall' && recallFoundIds.includes(dist.code);
            const isRecallRevealed =
              mode === 'recall' && recallRevealedIds.includes(dist.code);
            const isHinted = mode === 'locate' && hintMatchId === dist.code;

            let color = palette.hover;
            if (isLocateCorrect || isRecallFound) color = palette.correct;
            else if (isRecallRevealed) color = palette.revealed;
            if (isHinted) color = palette.hint;
            if (isSelected && mode === 'explore') color = palette.selected;
            if (isWrong) color = palette.wrong;

            return (
              <MapBlock
                key={`ov-${dist.code}`}
                id={dist.code}
                geometry={dist.geometry}
                centroid={dist.centroid}
                targetHeight={unitH * 2.05}
                targetColor={color}
                borderColor={palette.borderActive}
                dimmed={false}
                labelText={uiLang === 'th' ? dist.name.th : dist.name.en}
                labelSubtext={
                  dist.provinceName ? dist.provinceName[uiLang] : undefined
                }
                showLabel={isSelected || isHovered || isLocateCorrect || isRecallFound || isRecallRevealed}
                isHighlightedLabel={isSelected || isHovered}
                theme={theme}
                onSelect={handleSelect}
                onHover={setHoveredId}
              />
            );
          })}
        </>
      )}

      {/* LEVEL 2B: PER-PROVINCE DISTRICTS OR ALL LAOS 148 DISTRICTS (Uniform palette, no inner/outer split) */}
      {scope === 'districts' && (focusedProvinceCode || country === 'LA') &&
        districtList.map((dist, idx) => {
          const inFilter =
            Boolean(focusedProvinceCode) ||
            regionFilter === 'all' ||
            dist.regionCode === regionFilter;

          const isHovered = hoveredId === dist.code;
          const isSelected = selectedId === dist.code;
          const isWrong = locateWrongFlashId === dist.code;
          const isLocateCorrect =
            mode === 'locate' && locateCorrectIds.includes(dist.code);
          const isRecallFound =
            mode === 'recall' && recallFoundIds.includes(dist.code);
          const isRecallRevealed =
            mode === 'recall' && recallRevealedIds.includes(dist.code);
          const isHinted = mode === 'locate' && hintMatchId === dist.code;

          let color = idx % 2 === 0 ? palette.baseA : palette.baseB;
          if (!focusedProvinceCode && dist.regionCode) {
            color = palette.regionColors[dist.regionCode] ?? color;
          }

          let targetHeight = unitH * (0.95 + (idx % 3) * 0.06);

          if (showMastery && mode === 'explore') {
            if (locateDoneSet.has(dist.code) && recallDoneSet.has(dist.code)) {
              targetHeight = unitH * 2.1;
              color = palette.correct;
            } else if (
              locateDoneSet.has(dist.code) ||
              recallDoneSet.has(dist.code)
            ) {
              targetHeight = unitH * 1.55;
              color = palette.hover;
            }
          }

          if (isLocateCorrect || isRecallFound) {
            color = palette.correct;
            targetHeight = unitH * 1.9;
          } else if (isRecallRevealed) {
            color = palette.revealed;
            targetHeight = unitH * 1.5;
          }
          if (isHinted) {
            color = palette.hint;
            targetHeight = unitH * 1.65;
          }
          if (isSelected && mode === 'explore') {
            color = palette.selected;
            targetHeight = unitH * 2.1;
          } else if (isHovered && inFilter) {
            color =
              isLocateCorrect || isRecallFound ? palette.correct : palette.hover;
            targetHeight = Math.max(targetHeight, unitH * 1.45) + unitH * 0.28;
          }
          if (isWrong) {
            color = palette.wrong;
            targetHeight = unitH * 1.35;
          }

          const allowLabel =
            mode === 'explore'
              ? showLabels || isSelected || isHovered
              : isLocateCorrect || isRecallFound || isRecallRevealed;

          return (
            <MapBlock
              key={dist.code}
              id={dist.code}
              geometry={dist.geometry}
              centroid={dist.centroid}
              targetHeight={inFilter ? targetHeight : unitH * 0.45}
              targetColor={color}
              borderColor={
                isSelected || isHovered ? palette.borderActive : palette.border
              }
              dimmed={!inFilter}
              labelText={uiLang === 'th' ? dist.name.th : dist.name.en}
              labelSubtext={
                isSelected || isHovered
                  ? uiLang === 'th'
                    ? dist.name.en
                    : dist.name.th
                  : undefined
              }
              showLabel={inFilter && allowLabel}
              isHighlightedLabel={isSelected || isHovered}
              theme={theme}
              onSelect={handleSelect}
              onHover={setHoveredId}
            />
          );
        })}

      {/* LEVEL 3A: NATIONAL THAILAND 7,425 SUBDISTRICT SHAPES (MERGED 2-DRAW-CALL LAYER + HIGHLIGHTS) */}
      {scope === 'subdistricts' && !focusedProvinceCode && country === 'TH' && (
        <>
          <MergedMapLayer
            items={mergedSubdistrictItems}
            unitH={unitH}
            regionFilter={regionFilter}
            regionColors={palette.regionColors}
            dimColor={palette.dim}
            borderColor={palette.border}
            onSelect={handleSelect}
            onHover={setHoveredId}
          />
          {nationalSubdistrictOverlays.map((shape) => {
            const isHovered = hoveredId === shape.shapeId;
            const isSelected = selectedId === shape.shapeId;
            const isWrong = locateWrongFlashId === shape.shapeId;
            const anyLocateCorrect =
              mode === 'locate' &&
              shape.codes.some((c) => locateCorrectIds.includes(c));
            const anyRecallFound =
              mode === 'recall' &&
              shape.codes.some((c) => recallFoundIds.includes(c));
            const anyRecallRevealed =
              mode === 'recall' &&
              shape.codes.some((c) => recallRevealedIds.includes(c));
            const isHinted = mode === 'locate' && hintMatchId === shape.shapeId;

            let color = palette.hover;
            if (anyLocateCorrect || anyRecallFound) color = palette.correct;
            else if (anyRecallRevealed) color = palette.revealed;
            if (isHinted) color = palette.hint;
            if (isSelected && mode === 'explore') color = palette.selected;
            if (isWrong) color = palette.wrong;

            const firstMeta = subdistrictMap.get(shape.codes[0]);
            const labelText = firstMeta
              ? uiLang === 'th'
                ? firstMeta.th
                : firstMeta.en
              : shape.codes[0];

            return (
              <MapBlock
                key={`ov-${shape.shapeId}`}
                id={shape.shapeId}
                geometry={shape.geometry}
                centroid={shape.centroid}
                targetHeight={unitH * 2.15}
                targetColor={color}
                borderColor={palette.borderActive}
                dimmed={false}
                labelText={labelText}
                labelSubtext={
                  firstMeta
                    ? uiLang === 'th'
                      ? firstMeta.en
                      : firstMeta.th
                    : undefined
                }
                showLabel={
                  isSelected ||
                  isHovered ||
                  anyLocateCorrect ||
                  anyRecallFound ||
                  anyRecallRevealed
                }
                isHighlightedLabel={isSelected || isHovered}
                theme={theme}
                onSelect={handleSelect}
                onHover={setHoveredId}
              />
            );
          })}
        </>
      )}

      {/* LEVEL 3B: SUBDISTRICTS OF ACTIVE PROVINCE (TH) */}
      {scope === 'subdistricts' &&
        focusedProvinceCode &&
        country === 'TH' &&
        activeProvince &&
        activeProvince.subdistrictShapes.map((shape, idx) => {
          const isActiveDistrict =
            !focusedDistrictCode || shape.districtCode === focusedDistrictCode;

          const isHovered = hoveredId === shape.shapeId;
          const isSelected = selectedId === shape.shapeId;
          const isWrong = locateWrongFlashId === shape.shapeId;

          const anyLocateCorrect =
            mode === 'locate' &&
            shape.codes.some((c) => locateCorrectIds.includes(c));
          const anyRecallFound =
            mode === 'recall' &&
            shape.codes.some((c) => recallFoundIds.includes(c));
          const anyRecallRevealed =
            mode === 'recall' &&
            shape.codes.some((c) => recallRevealedIds.includes(c));
          const isHinted =
            mode === 'locate' && hintMatchId === shape.shapeId;

          let color = idx % 2 === 0 ? palette.baseA : palette.baseB;
          let targetHeight = isActiveDistrict
            ? unitH * (0.95 + (idx % 3) * 0.06)
            : unitH * 0.38;

          if (showMastery && mode === 'explore' && isActiveDistrict) {
            const code = shape.codes[0];
            if (locateDoneSet.has(code) && recallDoneSet.has(code)) {
              targetHeight = unitH * 2.1;
              color = palette.correct;
            } else if (locateDoneSet.has(code) || recallDoneSet.has(code)) {
              targetHeight = unitH * 1.55;
              color = palette.hover;
            }
          }

          if (anyLocateCorrect || anyRecallFound) {
            color = palette.correct;
            targetHeight = unitH * 1.9;
          } else if (anyRecallRevealed) {
            color = palette.revealed;
            targetHeight = unitH * 1.5;
          }
          if (isHinted) {
            color = palette.hint;
            targetHeight = unitH * 1.65;
          }
          if (isSelected && mode === 'explore') {
            color = palette.selected;
            targetHeight = unitH * 2.1;
          } else if (isHovered && isActiveDistrict) {
            color =
              anyLocateCorrect || anyRecallFound ? palette.correct : palette.hover;
            targetHeight = Math.max(targetHeight, unitH * 1.45) + unitH * 0.28;
          }
          if (isWrong) {
            color = palette.wrong;
            targetHeight = unitH * 1.35;
          }

          const firstMeta = subdistrictMap.get(shape.codes[0]);
          const labelText = firstMeta
            ? uiLang === 'th'
              ? firstMeta.th
              : firstMeta.en
            : shape.codes[0];

          const allowLabel =
            isActiveDistrict &&
            (mode === 'explore'
              ? focusedDistrictCode
                ? showLabels || isSelected || isHovered
                : isSelected || isHovered
              : anyLocateCorrect || anyRecallFound || anyRecallRevealed) &&
            subdistrictsActiveList.length > 0;

          return (
            <MapBlock
              key={shape.shapeId}
              id={shape.shapeId}
              geometry={shape.geometry}
              centroid={shape.centroid}
              targetHeight={targetHeight}
              targetColor={color}
              borderColor={
                isSelected || isHovered ? palette.borderActive : palette.border
              }
              dimmed={!isActiveDistrict}
              labelText={labelText}
              labelSubtext={
                firstMeta && (isSelected || isHovered)
                  ? uiLang === 'th'
                    ? firstMeta.en
                    : firstMeta.th
                  : undefined
              }
              showLabel={allowLabel}
              isHighlightedLabel={isSelected || isHovered}
              theme={theme}
              onSelect={handleSelect}
              onHover={setHoveredId}
            />
          );
        })}

      {/* US STATE CAPITALS 3D GOLD PINS (Rendered strictly in Capitals mode) */}
      {visibleCities.length > 0 && (
        <CityMarkersLayer
          cities={visibleCities}
          country={country}
          unitH={unitH}
          theme={theme}
          uiLang={uiLang}
          mode={mode}
          showLabels={showLabels}
          selectedParentId={selectedId}
          hoveredParentId={hoveredId}
          hoveredCityId={hoveredCityId}
          solvedParentIds={solvedParentIds}
          revealedParentIds={revealedParentIds}
          onHoverCity={setHoveredCityId}
          onSelectCityParent={handleSelectCityParent}
        />
      )}

      <CameraRig />
    </>
  );
};

export const Map3D: React.FC = () => {
  const theme = useTerraStore((s) => s.theme);

  return (
    <div
      className={`map-canvas-wrap ${theme}`}
      onContextMenu={(e) => e.preventDefault()}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 2100, 1400], fov: 42, near: 0.15, far: 18000 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <SceneContent />
      </Canvas>
    </div>
  );
};
