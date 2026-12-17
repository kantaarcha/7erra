import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  getActiveCityList,
  getActiveCountryDataset,
  getActiveDistrictList,
  getActiveProvinceList,
  getActiveSubdistrictList,
  getActiveWorldCountryList,
  useTerraStore,
} from '../store/useTerraStore';
import {
  buildExtrudedGeo,
  projectLonLat,
  projectToWorld,
} from '../utils/geoTo3d';
import { translations } from '../i18n/translations';
import { GlobeLayer } from './GlobeLayer';
import type {
  CityItem,
  CountryCode,
  GeoPolygonGeometry,
  MapScope,
  RegionFilter,
  WorldCountryItem,
  WorldZoneFilter,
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
  isOverlay?: boolean;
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
    isOverlay = false,
    labelText,
    labelSubtext,
    showLabel,
    isHighlightedLabel,
    theme,
    onSelect,
    onHover,
  }) => {
    const downPos = useRef<[number, number] | null>(null);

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

    const liftY = isOverlay ? Math.max(targetHeight * 0.04, 0.02) : 0;
    const labelWorldPos = useMemo(
      () => projectToWorld(centroid[0], centroid[1], liftY + targetHeight * 1.18, country),
      [centroid, targetHeight, liftY, country],
    );

    return (
      <group>
        <group
          position={[0, liftY, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[1, 1, targetHeight]}
        >
          <mesh
            geometry={extrudeGeometry}
            renderOrder={isOverlay ? 4 : 1}
            onPointerDown={handlePointerDown}
            onClick={handleClick}
            onPointerOver={handlePointerOver}
            onPointerOut={handlePointerOut}
          >
            <meshStandardMaterial
              color={targetColor}
              roughness={0.56}
              metalness={0.04}
              transparent={dimmed}
              opacity={dimmed ? 0.28 : 1}
              polygonOffset
              polygonOffsetFactor={isOverlay ? -2 : 1}
              polygonOffsetUnits={isOverlay ? -2 : 1}
            />
          </mesh>
          <lineSegments geometry={borderGeometry} renderOrder={isOverlay ? 5 : 2}>
            <lineBasicMaterial
              color={borderColor}
              transparent
              opacity={dimmed ? 0.16 : 0.78}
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
  country?: CountryCode;
  unitH: number;
  regionFilter: RegionFilter;
  regionColors: Record<string, string>;
  dimColor: string;
  borderColor: string;
  customColorsById?: Record<string, string>;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

const MergedMapLayer: React.FC<MergedMapLayerProps> = React.memo(
  ({
    items,
    country = 'TH',
    unitH,
    regionFilter,
    regionColors,
    dimColor,
    borderColor,
    customColorsById,
    onSelect,
    onHover,
  }) => {
    const downPos = useRef<[number, number] | null>(null);
    const { invalidate } = useThree();

    const { mergedMeshGeo, mergedBorderHigh, triRanges, vertMeta } = useMemo(() => {
      const meshParts: THREE.BufferGeometry[] = [];
      const bHighParts: THREE.BufferGeometry[] = [];
      const ranges: { start: number; end: number; id: string }[] = [];
      const vMeta: {
        start: number;
        end: number;
        id: string;
        regionCode: string;
        alt: boolean;
      }[] = [];

      let triCursor = 0;
      let vertCursor = 0;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const { extrudeGeometry, borderGeometry } = buildExtrudedGeo(
          item.geometry,
          country,
        );
        const h = unitH * (0.88 + (i % 3) * 0.06);
        extrudeGeometry.scale(1, 1, h);
        borderGeometry.scale(1, 1, h);

        const vertCount = extrudeGeometry.getAttribute('position').count;
        const triCount = vertCount / 3;

        meshParts.push(extrudeGeometry);
        if (borderGeometry.getAttribute('position')?.count) {
          bHighParts.push(borderGeometry);
        } else {
          borderGeometry.dispose();
        }

        ranges.push({ start: triCursor, end: triCursor + triCount, id: item.id });
        vMeta.push({
          start: vertCursor,
          end: vertCursor + vertCount,
          id: item.id,
          regionCode: item.regionCode ?? '2',
          alt: i % 2 === 0,
        });

        triCursor += triCount;
        vertCursor += vertCount;
      }

      const mergedM =
        meshParts.length > 0 ? mergeGeometries(meshParts, false) : new THREE.BufferGeometry();
      const mergedBH =
        bHighParts.length > 0 ? mergeGeometries(bHighParts, false) : new THREE.BufferGeometry();

      for (const g of meshParts) g.dispose();
      for (const g of bHighParts) g.dispose();

      if (mergedM && mergedM.getAttribute('position')) {
        const totalVerts = mergedM.getAttribute('position').count;
        mergedM.setAttribute(
          'color',
          new THREE.BufferAttribute(new Float32Array(totalVerts * 3), 3),
        );
      }

      return {
        mergedMeshGeo: mergedM,
        mergedBorderHigh: mergedBH,
        triRanges: ranges,
        vertMeta: vMeta,
      };
    }, [items, country, unitH]);

    useEffect(() => {
      return () => {
        mergedMeshGeo?.dispose();
        mergedBorderHigh?.dispose();
      };
    }, [mergedMeshGeo, mergedBorderHigh]);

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
        const overrideHex = customColorsById?.[vm.id];
        if (overrideHex) {
          tmp.set(overrideHex);
        } else {
          const inFilter = regionFilter === 'all' || vm.regionCode === regionFilter;
          const base = regionObjMap[vm.regionCode] ?? dimC;
          if (inFilter) {
            tmp.copy(base);
            if (vm.alt) tmp.offsetHSL(0, 0, 0.025);
          } else {
            tmp.copy(dimC);
          }
        }
        for (let v = vm.start; v < vm.end; v++) {
          const baseIdx = v * 3;
          arr[baseIdx] = tmp.r;
          arr[baseIdx + 1] = tmp.g;
          arr[baseIdx + 2] = tmp.b;
        }
      }
      colorAttr.needsUpdate = true;
      invalidate();
    }, [
      mergedMeshGeo,
      vertMeta,
      regionFilter,
      regionColors,
      dimColor,
      customColorsById,
      invalidate,
    ]);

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

    if (!mergedMeshGeo || !mergedBorderHigh) return null;

    return (
      <group rotation={[-Math.PI / 2, 0, 0]}>
        <mesh
          geometry={mergedMeshGeo}
          renderOrder={1}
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
          <meshStandardMaterial
            vertexColors
            roughness={0.58}
            metalness={0.04}
            polygonOffset
            polygonOffsetFactor={1}
            polygonOffsetUnits={1}
          />
        </mesh>
        <lineSegments geometry={mergedBorderHigh} renderOrder={2}>
          <lineBasicMaterial
            color={borderColor}
            transparent
            opacity={0.62}
          />
        </lineSegments>
      </group>
    );
  },
);

MergedMapLayer.displayName = 'MergedMapLayer';

interface WorldHighlightOverlayProps {
  item: WorldCountryItem;
  unitH: number;
  isWorldMode: boolean;
  theme: 'dark' | 'light';
  uiLang: 'th' | 'en';
  labelSubtext: string;
  fillColor: string;
  borderColor: string;
}

const WorldHighlightOverlay: React.FC<WorldHighlightOverlayProps> = React.memo(
  ({
    item,
    unitH,
    isWorldMode,
    theme,
    uiLang,
    labelSubtext,
    fillColor,
    borderColor,
  }) => {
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

    const h = unitH * (isWorldMode ? 0.72 : 0.48);
    const liftY = Math.max(h * 0.05, 0.03);
    const labelPos = projectToWorld(
      item.centroid[0],
      item.centroid[1],
      liftY + h + unitH * 0.72,
      'WORLD',
    );

    return (
      <group>
        <group
          position={[0, liftY, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[1, 1, h]}
        >
          <mesh geometry={extrudeGeometry} renderOrder={4}>
            <meshStandardMaterial
              color={fillColor}
              roughness={0.5}
              metalness={0.04}
              polygonOffset
              polygonOffsetFactor={-2}
              polygonOffsetUnits={-2}
            />
          </mesh>
          <lineSegments geometry={borderGeometry} renderOrder={5}>
            <lineBasicMaterial color={borderColor} transparent opacity={0.92} />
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
            <span className="map-3d-label-sub">{labelSubtext}</span>
          </div>
        </Html>
      </group>
    );
  },
);

WorldHighlightOverlay.displayName = 'WorldHighlightOverlay';

interface WorldAtlasLayerProps {
  countries: WorldCountryItem[];
  extraTerritories?: WorldCountryItem[];
  activeCountry: CountryCode;
  scope: MapScope;
  showHome: boolean;
  showLabels: boolean;
  showMastery: boolean;
  mode: 'explore' | 'locate' | 'recall';
  worldFilter: 'all' | 'playable' | 'soon';
  worldZoneFilter: WorldZoneFilter;
  unitH: number;
  theme: 'dark' | 'light';
  uiLang: 'th' | 'en';
  selectedId: string | null;
  hoveredId: string | null;
  neighborHovered: CountryCode | null;
  hoveredComingSoon: WorldCountryItem | null;
  selectedComingSoon: WorldCountryItem | null;
  locateCorrectIds: string[];
  locateWrongFlashId: string | null;
  hintCode: string | null;
  recallFoundIds: string[];
  recallRevealedIds: string[];
  locateDoneSet: Set<string>;
  recallDoneSet: Set<string>;
  onHoverPlayable: (code: CountryCode | null) => void;
  onActivatePlayable: (code: Exclude<CountryCode, 'WORLD'>) => void;
  onHoverWorldCountry: (item: WorldCountryItem | null) => void;
  onSelectWorldCountry: (item: WorldCountryItem) => void;
}

const FLAT_ENCLAVE_MICRO_CODES = new Set([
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

const WorldAtlasLayer: React.FC<WorldAtlasLayerProps> = React.memo(
  ({
    countries,
    extraTerritories = [],
    activeCountry,
    scope,
    showHome,
    showLabels,
    showMastery,
    mode,
    worldFilter,
    worldZoneFilter,
    unitH,
    theme,
    uiLang,
    selectedId,
    hoveredId,
    neighborHovered,
    hoveredComingSoon,
    selectedComingSoon,
    locateCorrectIds,
    locateWrongFlashId,
    hintCode,
    recallFoundIds,
    recallRevealedIds,
    locateDoneSet,
    recallDoneSet,
    onHoverPlayable,
    onActivatePlayable,
    onHoverWorldCountry,
    onSelectWorldCountry,
  }) => {
    const downPos = useRef<[number, number] | null>(null);
    const { invalidate } = useThree();
    const isWorldMode = activeCountry === 'WORLD';

    const visibleWorldItems = useMemo(
      () =>
        countries.filter(
          (c) => isWorldMode || c.playableCode !== activeCountry,
        ),
      [countries, isWorldMode, activeCountry],
    );

    const visibleExtraItems = useMemo(
      () =>
        extraTerritories.filter(
          (c) => isWorldMode || c.playableCode !== activeCountry,
        ),
      [extraTerritories, isWorldMode, activeCountry],
    );

    const { mergedAtlasMesh, mergedBorderHigh, triMeta, extraAtlasMesh, extraAtlasBorder } = useMemo(() => {
      const meshes: THREE.BufferGeometry[] = [];
      const bHighs: THREE.BufferGeometry[] = [];
      const meta: {
        startTri: number;
        endTri: number;
        startVert: number;
        endVert: number;
        item: WorldCountryItem;
      }[] = [];

      let triCursor = 0;
      let vertCursor = 0;

      for (const c of visibleWorldItems) {
        const { extrudeGeometry, borderGeometry } = buildExtrudedGeo(
          c.geometry,
          'WORLD',
        );
        const hScale = FLAT_ENCLAVE_MICRO_CODES.has(c.code)
          ? 1.75
          : c.playableCode
            ? 1.55
            : 1.0;
        extrudeGeometry.scale(1, 1, hScale);
        borderGeometry.scale(1, 1, hScale);

        const vertCount = extrudeGeometry.getAttribute('position').count;
        const triCount = vertCount / 3;
        meshes.push(extrudeGeometry);
        if (borderGeometry.getAttribute('position')?.count) bHighs.push(borderGeometry);
        else borderGeometry.dispose();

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

      const m = meshes.length > 0 ? mergeGeometries(meshes, false) : null;
      const bh = bHighs.length > 0 ? mergeGeometries(bHighs, false) : null;
      for (const g of meshes) g.dispose();
      for (const g of bHighs) g.dispose();

      if (m && m.getAttribute('position')) {
        const count = m.getAttribute('position').count;
        m.setAttribute(
          'color',
          new THREE.BufferAttribute(new Float32Array(count * 3), 3),
        );
      }

      const exMeshes: THREE.BufferGeometry[] = [];
      const exBorders: THREE.BufferGeometry[] = [];
      for (const ex of visibleExtraItems) {
        const { extrudeGeometry, borderGeometry } = buildExtrudedGeo(ex.geometry, 'WORLD');
        const hScale = ex.playableCode ? 1.45 : 0.95;
        extrudeGeometry.scale(1, 1, hScale);
        borderGeometry.scale(1, 1, hScale);
        if (extrudeGeometry.getAttribute('position')?.count) exMeshes.push(extrudeGeometry);
        else extrudeGeometry.dispose();
        if (borderGeometry.getAttribute('position')?.count) exBorders.push(borderGeometry);
        else borderGeometry.dispose();
      }
      const exM = exMeshes.length > 0 ? mergeGeometries(exMeshes, false) : null;
      const exB = exBorders.length > 0 ? mergeGeometries(exBorders, false) : null;
      for (const g of exMeshes) g.dispose();
      for (const g of exBorders) g.dispose();

      return {
        mergedAtlasMesh: m,
        mergedBorderHigh: bh,
        triMeta: meta,
        extraAtlasMesh: exM,
        extraAtlasBorder: exB,
      };
    }, [visibleWorldItems, visibleExtraItems]);

    useEffect(() => {
      return () => {
        mergedAtlasMesh?.dispose();
        mergedBorderHigh?.dispose();
        extraAtlasMesh?.dispose();
        extraAtlasBorder?.dispose();
      };
    }, [mergedAtlasMesh, mergedBorderHigh, extraAtlasMesh, extraAtlasBorder]);

    useEffect(() => {
      if (!mergedAtlasMesh) return;
      const colorAttr = mergedAtlasMesh.getAttribute('color') as
        | THREE.BufferAttribute
        | undefined;
      if (!colorAttr) return;

      const arr = colorAttr.array as Float32Array;
      const tmp = new THREE.Color();

      const cPlayable = new THREE.Color(
        isWorldMode
          ? theme === 'dark'
            ? '#10B981'
            : '#34D399'
          : theme === 'dark'
            ? '#15392F'
            : '#B7E2D2',
      );
      const cPlayableHover = new THREE.Color(
        isWorldMode
          ? theme === 'dark'
            ? '#34D399'
            : '#059669'
          : theme === 'dark'
            ? '#1F5A4A'
            : '#6EE7B7',
      );
      const cSoon = new THREE.Color(theme === 'dark' ? '#24384E' : '#CEDAE6');
      const cSoonHover = new THREE.Color(theme === 'dark' ? '#3B5570' : '#94A3B8');
      const cDim = new THREE.Color(theme === 'dark' ? '#142334' : '#E2E8F0');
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
        const isPlayable = Boolean(c.playableCode);
        const inZone =
          !isWorldMode ||
          worldZoneFilter === 'all' ||
          c.continent.en === worldZoneFilter;
        const inPlayFilter =
          !isWorldMode ||
          worldFilter === 'all' ||
          (worldFilter === 'playable' && isPlayable) ||
          (worldFilter === 'soon' && !isPlayable);
        const inFilter = inZone && inPlayFilter;

        const isHov =
          !showHome &&
          ((isPlayable && neighborHovered === c.playableCode) ||
            hoveredComingSoon?.code === c.code ||
            hoveredId === c.code);
        const isSel =
          !showHome &&
          (selectedComingSoon?.code === c.code || selectedId === c.code);

        if (!inFilter && !showHome) {
          tmp.copy(cDim);
        } else if (!isWorldMode || showHome || mode === 'explore') {
          if (showMastery && isWorldMode && mode === 'explore' && !showHome) {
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
          const isSolved =
            (mode === 'locate' && correctSet.has(c.code)) ||
            (mode === 'recall' && foundSet.has(c.code));
          const isRev = mode === 'recall' && revSet.has(c.code);
          const isHint = mode === 'locate' && hintCode === c.code;
          const isWrong = locateWrongFlashId === c.code;

          if (isPlayable) {
            tmp.set(theme === 'dark' ? '#173732' : '#B9E6D3');
          } else {
            tmp.copy(cSoon);
          }
          if (isSolved) tmp.copy(cCorrect);
          else if (isRev) tmp.copy(cRevealed);
          if (isHint) tmp.copy(cHint);
          if (isHov && !isSolved) tmp.copy(cTeal);
          if (isWrong) tmp.copy(cWrong);
        }

        for (let v = tm.startVert; v < tm.endVert; v++) {
          const baseIdx = v * 3;
          arr[baseIdx] = tmp.r;
          arr[baseIdx + 1] = tmp.g;
          arr[baseIdx + 2] = tmp.b;
        }
      }
      colorAttr.needsUpdate = true;
      invalidate();
    }, [
      mergedAtlasMesh,
      triMeta,
      isWorldMode,
      theme,
      showHome,
      showMastery,
      mode,
      worldFilter,
      worldZoneFilter,
      selectedId,
      hoveredId,
      neighborHovered,
      hoveredComingSoon,
      selectedComingSoon,
      locateCorrectIds,
      locateWrongFlashId,
      hintCode,
      recallFoundIds,
      recallRevealedIds,
      locateDoneSet,
      recallDoneSet,
      invalidate,
    ]);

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

    useEffect(() => () => graticuleGeo.dispose(), [graticuleGeo]);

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

    const atlasH = unitH * (isWorldMode ? 0.34 : 0.24);
    const soonBorder = theme === 'dark' ? '#334155' : '#64748B';
    const t = translations[uiLang];

    const activeOverlay = !showHome
      ? hoveredComingSoon ??
        selectedComingSoon ??
        (neighborHovered
          ? visibleWorldItems.find((c) => c.playableCode === neighborHovered) ?? null
          : selectedId && isWorldMode
            ? visibleWorldItems.find((c) => c.code === selectedId) ?? null
            : null)
      : null;

    const flatMicroPadGeo = useMemo(() => new THREE.CylinderGeometry(3.1, 3.1, 0.9, 6), []);
    useEffect(() => () => flatMicroPadGeo.dispose(), [flatMicroPadGeo]);

    const microstateCountries = useMemo(
      () =>
        visibleWorldItems.filter(
          (c) => c.areaSqKm < 1200 || FLAT_ENCLAVE_MICRO_CODES.has(c.code),
        ),
      [visibleWorldItems],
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

        {/* Passive Non-195 Visual Backdrop (Greenland / Taiwan) */}
        {extraAtlasMesh && extraAtlasBorder && (
          <group
            position={[0, isWorldMode ? 0 : -unitH * 0.12, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[1, 1, atlasH]}
          >
            <mesh geometry={extraAtlasMesh} renderOrder={1}>
              <meshStandardMaterial
                color={theme === 'dark' ? '#1E3044' : '#CBD5E1'}
                roughness={0.65}
                metalness={0.04}
                transparent={!isWorldMode && !showHome}
                opacity={isWorldMode || showHome ? 1 : 0.65}
                polygonOffset
                polygonOffsetFactor={1}
                polygonOffsetUnits={1}
              />
            </mesh>
            <lineSegments geometry={extraAtlasBorder} renderOrder={2}>
              <lineBasicMaterial
                color={soonBorder}
                transparent
                opacity={0.48}
              />
            </lineSegments>
          </group>
        )}

        {/* Unified 195-Country Batched World Layer */}
        {mergedAtlasMesh && mergedBorderHigh && (
          <group
            position={[0, isWorldMode ? 0 : -unitH * 0.12, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[1, 1, atlasH]}
          >
            <mesh
              geometry={mergedAtlasMesh}
              renderOrder={1}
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
                if (!hit) return;
                if (!isWorldMode) {
                  if (hit.playableCode) onActivatePlayable(hit.playableCode);
                  else onSelectWorldCountry(hit);
                } else {
                  onSelectWorldCountry(hit);
                }
              }}
              onPointerMove={(e) => {
                if (showHome) return;
                e.stopPropagation();
                const hit = findCountryFromFace(e.faceIndex);
                document.body.style.cursor = hit ? 'pointer' : 'auto';
                if (!isWorldMode) {
                  onHoverPlayable(hit?.playableCode ?? null);
                  onHoverWorldCountry(hit && !hit.playableCode ? hit : null);
                } else {
                  onHoverPlayable(hit?.playableCode ?? null);
                  onHoverWorldCountry(hit);
                }
              }}
              onPointerOut={(e) => {
                if (showHome) return;
                e.stopPropagation();
                document.body.style.cursor = 'auto';
                onHoverPlayable(null);
                onHoverWorldCountry(null);
              }}
            >
              <meshStandardMaterial
                vertexColors
                roughness={0.6}
                metalness={0.04}
                transparent={!isWorldMode && !showHome}
                opacity={isWorldMode || showHome ? 1 : 0.72}
                polygonOffset
                polygonOffsetFactor={1}
                polygonOffsetUnits={1}
              />
            </mesh>
            <lineSegments geometry={mergedBorderHigh} renderOrder={2}>
              <lineBasicMaterial
                color={soonBorder}
                transparent
                opacity={0.62}
              />
            </lineSegments>
          </group>
        )}

        {/* Clickable Microstate Target Pads in Flat World Mode */}
        {isWorldMode &&
          !showHome &&
          scope !== 'capitals' &&
          microstateCountries.map((c) => {
            const inZone = worldZoneFilter === 'all' || c.continent.en === worldZoneFilter;
            const inPlay =
              worldFilter === 'all' ||
              (worldFilter === 'playable' && Boolean(c.playableCode)) ||
              (worldFilter === 'soon' && !c.playableCode);
            if (!inZone || !inPlay) return null;

            const anchor = c.capital?.lonLat ?? c.centroid;
            const [px, py] = projectLonLat(anchor[0], anchor[1], 'WORLD');
            const isSel = selectedComingSoon?.code === c.code || selectedId === c.code;
            const isHov = hoveredComingSoon?.code === c.code || hoveredId === c.code;
            const isSolved = solvedSet.has(c.code);
            const isRev = revealedSet.has(c.code);
            const isHint = mode === 'locate' && hintCode === c.code;
            const isWrong = locateWrongFlashId === c.code;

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
                key={`micro-f-${c.code}`}
                geometry={flatMicroPadGeo}
                position={[px, atlasH * 1.95, -py]}
                scale={isSel || isHov || isHint ? 1.35 : 0.92}
                renderOrder={3}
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
                  onSelectWorldCountry(c);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = 'pointer';
                  onHoverPlayable(c.playableCode ?? null);
                  onHoverWorldCountry(c);
                }}
                onPointerOut={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = 'auto';
                  onHoverPlayable(null);
                  onHoverWorldCountry(null);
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

        {/* Active Hover / Selected Highlight */}
        {activeOverlay && mode === 'explore' && (
          <WorldHighlightOverlay
            item={activeOverlay}
            unitH={unitH}
            isWorldMode={isWorldMode}
            theme={theme}
            uiLang={uiLang}
            fillColor={
              activeOverlay.playableCode
                ? theme === 'dark'
                  ? '#34D399'
                  : '#059669'
                : theme === 'dark'
                  ? '#3B4D63'
                  : '#94A3B8'
            }
            borderColor={activeOverlay.playableCode ? '#FFF7ED' : '#FBBF24'}
            labelSubtext={
              activeOverlay.playableCode
                ? uiLang === 'th'
                  ? 'คลิกเพื่อเข้าฝึก'
                  : 'Click to Study'
                : t.comingSoonLong
            }
          />
        )}

        {/* World Labels when Show Labels toggle is ON */}
        {isWorldMode &&
          !showHome &&
          showLabels &&
          mode === 'explore' &&
          visibleWorldItems
            .filter((c) => c.playableCode && c !== activeOverlay)
            .map((c) => (
              <Html
                key={`wl-${c.code}`}
                position={projectToWorld(
                  c.centroid[0],
                  c.centroid[1],
                  atlasH * 1.9 + unitH * 0.4,
                  'WORLD',
                )}
                center
                zIndexRange={[8, 0]}
                style={{ pointerEvents: 'none' }}
              >
                <div className={`map-3d-label ${theme}`}>
                  <span className="map-3d-label-main">{c.name[uiLang]}</span>
                </div>
              </Html>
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

    const active = isHovered || (mode === 'explore' && isParentSelected);
    const scaleUnit = unitH * (isHovered ? 0.68 : active ? 0.6 : 0.46);
    const spireHeight = unitH * (active ? 1.42 : 1.02);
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

        {/* Faceted octahedron crystal + hexagonal halo */}
        <group position={beaconPos}>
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

const CameraRig: React.FC<{ isGlobeView: boolean }> = ({ isGlobeView }) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size, invalidate } = useThree();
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
    invalidate();
  }, [camera, size.width, size.height, showHome, invalidate]);

  useEffect(() => {
    goalPos.current.set(...cameraPreset.position);
    goalTarget.current.set(...cameraPreset.target);
    isFlying.current = true;
    invalidate();
  }, [cameraPreset, invalidate]);

  // Subtle slow globe idle spin on Home screen without keeping heavy GPU loop on map screens
  useEffect(() => {
    if (!showHome) return;
    const id = window.setInterval(() => {
      invalidate();
    }, 50);
    return () => window.clearInterval(id);
  }, [showHome, invalidate]);

  useFrame((state, delta) => {
    if (!controlsRef.current) return;
    const cam = state.camera as THREE.PerspectiveCamera;
    const camDist = cam.position.distanceTo(controlsRef.current.target);
    const idealNear = Math.max(0.25, Math.min(8.0, camDist * 0.015));
    const idealFar = Math.max(4500, camDist * 4.5);
    if (
      Math.abs(cam.near - idealNear) / Math.max(0.1, cam.near) > 0.15 ||
      Math.abs(cam.far - idealFar) > 400
    ) {
      Object.assign(cam, { near: idealNear, far: idealFar });
      cam.updateProjectionMatrix();
    }

    if (showHome) {
      controlsRef.current.update();
      return;
    }
    if (!isFlying.current) return;
    const alpha = Math.min(1, delta * 6.5);
    camera.position.lerp(goalPos.current, alpha);
    controlsRef.current.target.lerp(goalTarget.current, alpha);
    controlsRef.current.update();
    invalidate();

    const convergeEps = Math.max(0.05, cameraPreset.span * 0.0025);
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
      dampingFactor={0.09}
      enablePan={!isGlobeView}
      screenSpacePanning={false}
      autoRotate={showHome}
      autoRotateSpeed={0.35}
      minDistance={isGlobeView ? 270 : 0.35}
      maxDistance={isGlobeView ? 1050 : 7200}
      minPolarAngle={0.08}
      maxPolarAngle={isGlobeView ? Math.PI - 0.08 : Math.PI / 2.22}
      rotateSpeed={isGlobeView ? 0.65 : 0.75}
      zoomSpeed={1.0}
      panSpeed={0.95}
      onStart={() => {
        isFlying.current = false;
      }}
      onChange={() => {
        invalidate();
      }}
      mouseButtons={
        isGlobeView
          ? {
              LEFT: THREE.MOUSE.ROTATE,
              MIDDLE: THREE.MOUSE.DOLLY,
              RIGHT: THREE.MOUSE.ROTATE,
            }
          : {
              LEFT: THREE.MOUSE.PAN,
              MIDDLE: THREE.MOUSE.DOLLY,
              RIGHT: THREE.MOUSE.ROTATE,
            }
      }
      touches={
        isGlobeView
          ? {
              ONE: THREE.TOUCH.ROTATE,
              TWO: THREE.TOUCH.DOLLY_ROTATE,
            }
          : {
              ONE: THREE.TOUCH.PAN,
              TWO: THREE.TOUCH.DOLLY_ROTATE,
            }
      }
    />
  );
};

const SceneContent: React.FC = () => {
  const country = useTerraStore((s) => s.country);
  const worldData = useTerraStore((s) => s.worldData);
  const countryCache = useTerraStore((s) => s.countryCache);
  const allDistrictsData = useTerraStore((s) => s.allDistrictsData);
  const allSubdistrictsData = useTerraStore((s) => s.allSubdistrictsData);
  const activeProvince = useTerraStore((s) => s.activeProvince);
  const theme = useTerraStore((s) => s.theme);
  const uiLang = useTerraStore((s) => s.uiLang);
  const hoveredCityId = useTerraStore((s) => s.hoveredCityId);
  const setHoveredCityId = useTerraStore((s) => s.setHoveredCityId);
  const mode = useTerraStore((s) => s.mode);
  const scope = useTerraStore((s) => s.scope);
  const regionFilter = useTerraStore((s) => s.regionFilter);
  const worldProjection = useTerraStore((s) => s.worldProjection);
  const worldFilter = useTerraStore((s) => s.worldFilter);
  const worldZoneFilter = useTerraStore((s) => s.worldZoneFilter);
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

  const { invalidate } = useThree();

  const isGlobeView = showHome || (country === 'WORLD' && worldProjection === 'globe');

  const effectiveScope =
    country === 'WORLD'
      ? scope === 'capitals'
        ? 'capitals'
        : 'provinces'
      : country !== 'TH' && country !== 'LA'
        ? scope === 'capitals'
          ? 'capitals'
          : 'provinces'
        : scope;

  const isProvinceLikeScope =
    country !== 'WORLD' &&
    (effectiveScope === 'provinces' || effectiveScope === 'capitals');
  const isCapitalsMode = effectiveScope === 'capitals';
  const unitH = Math.max(0.035, cameraPreset.span * 0.022);

  useEffect(() => {
    invalidate();
  }, [
    country,
    effectiveScope,
    worldProjection,
    worldFilter,
    worldZoneFilter,
    regionFilter,
    selectedId,
    hoveredId,
    hoveredCityId,
    showLabels,
    showMastery,
    theme,
    mode,
    locateCorrectIds,
    locateWrongFlashId,
    recallFoundIds,
    recallRevealedIds,
    invalidate,
  ]);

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
    if (country === 'WORLD' || isProvinceLikeScope || effectiveScope === 'districts') {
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
    country,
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
      if (country === 'WORLD') {
        const wc = worldData.countries.find((x) => x.code === parentCode);
        if (wc) {
          selectComingSoonCountry(wc, false);
        }
      } else {
        setSelectedId(parentCode === selectedId ? null : parentCode);
      }
    }
  };

  const handleWorldCountrySelect = (wc: WorldCountryItem) => {
    if (mode === 'locate') {
      submitLocateClick(wc.code);
      return;
    }
    if (mode === 'recall') return;
    if (wc.playableCode) {
      void setCountry(wc.playableCode, 'all');
    } else {
      selectComingSoonCountry(wc, false);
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
    () => getActiveProvinceList({ country, countryCache }),
    [country, countryCache],
  );

  const capitalByParentMap = useMemo(() => {
    const map = new Map<string, CityItem>();
    const activeDs = getActiveCountryDataset({ country, countryCache });
    if (isCapitalsMode && activeDs) {
      for (const c of activeDs.cities) {
        map.set(c.parentCode, c);
      }
    }
    return map;
  }, [country, countryCache, isCapitalsMode]);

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
    if (showHome || !isCapitalsMode) return [];
    const raw = getActiveCityList({
      country,
      scope,
      countryCache,
      worldData,
      worldFilter,
      worldZoneFilter,
    });
    if (country !== 'WORLD' && regionFilter !== 'all') {
      const allowedParents = new Set(
        provinceList
          .filter((p) => p.regionCode === regionFilter)
          .map((p) => p.code),
      );
      return raw.filter((c) => allowedParents.has(c.parentCode));
    }
    return raw;
  }, [
    showHome,
    isCapitalsMode,
    country,
    scope,
    countryCache,
    worldData,
    worldFilter,
    worldZoneFilter,
    regionFilter,
    provinceList,
  ]);

  // Batched Admin-1 Items + Dynamic Color Map + Lightweight Highlight Overlays
  const mergedProvinceItems: MergedLayerItem[] = useMemo(
    () =>
      provinceList.map((p) => ({
        id: p.code,
        regionCode: p.regionCode,
        geometry: p.geometry,
      })),
    [provinceList],
  );

  const provinceCustomColors = useMemo(() => {
    if (!isProvinceLikeScope || provinceList.length === 0) return undefined;
    const map: Record<string, string> = {};
    const correctSet = new Set(locateCorrectIds);
    const foundSet = new Set(recallFoundIds);
    const revSet = new Set(recallRevealedIds);

    for (const prov of provinceList) {
      const inFilter =
        regionFilter === 'all' || prov.regionCode === regionFilter;
      if (!inFilter) {
        map[prov.code] = palette.dim;
        continue;
      }
      if (showMastery && mode === 'explore') {
        if (locateDoneSet.has(prov.code) && recallDoneSet.has(prov.code)) {
          map[prov.code] = palette.correct;
        } else if (locateDoneSet.has(prov.code) || recallDoneSet.has(prov.code)) {
          map[prov.code] = palette.hover;
        }
      }
      if (
        (mode === 'locate' && correctSet.has(prov.code)) ||
        (mode === 'recall' && foundSet.has(prov.code))
      ) {
        map[prov.code] = palette.correct;
      } else if (mode === 'recall' && revSet.has(prov.code)) {
        map[prov.code] = palette.revealed;
      }
    }
    return map;
  }, [
    isProvinceLikeScope,
    provinceList,
    regionFilter,
    palette,
    showMastery,
    mode,
    locateDoneSet,
    recallDoneSet,
    locateCorrectIds,
    recallFoundIds,
    recallRevealedIds,
  ]);

  const highlightedProvinceOverlays = useMemo(() => {
    if (!isProvinceLikeScope) return [];
    const correctSet = new Set(locateCorrectIds);
    const foundSet = new Set(recallFoundIds);
    const revSet = new Set(recallRevealedIds);
    return provinceList.filter((prov) => {
      const inFilter = regionFilter === 'all' || prov.regionCode === regionFilter;
      if (!inFilter) return false;
      const isSolved =
        (mode === 'locate' && correctSet.has(prov.code)) ||
        (mode === 'recall' && foundSet.has(prov.code));
      const isRev = mode === 'recall' && revSet.has(prov.code);
      return (
        prov.code === selectedId ||
        prov.code === hoveredId ||
        prov.code === locateWrongFlashId ||
        (mode === 'locate' && hintMatchId === prov.code) ||
        isSolved ||
        isRev
      );
    });
  }, [
    isProvinceLikeScope,
    provinceList,
    regionFilter,
    mode,
    selectedId,
    hoveredId,
    locateWrongFlashId,
    hintMatchId,
    locateCorrectIds,
    recallFoundIds,
    recallRevealedIds,
  ]);

  // Districts & Subdistricts
  const districtList = useMemo(
    () =>
      getActiveDistrictList({
        country,
        focusedProvinceCode,
        activeProvince,
        regionFilter: 'all',
        allDistrictsData,
        countryCache,
      }),
    [country, focusedProvinceCode, activeProvince, allDistrictsData, countryCache],
  );

  const mergedDistrictItems: MergedLayerItem[] = useMemo(
    () =>
      allDistrictsData
        ? allDistrictsData.districts.map((d) => ({
            id: d.code,
            regionCode: d.regionCode,
            geometry: d.geometry,
          }))
        : [],
    [allDistrictsData],
  );

  const mergedSubdistrictItems: MergedLayerItem[] = useMemo(() => {
    if (!allSubdistrictsData) return [];
    return allSubdistrictsData.shapes.map((s) => ({
      id: s.shapeId,
      regionCode: s.regionCode,
      geometry: s.geometry,
    }));
  }, [allSubdistrictsData]);

  const nationalDistrictOverlays = useMemo(() => {
    if (
      scope !== 'districts' ||
      focusedProvinceCode ||
      country !== 'TH' ||
      !allDistrictsData
    ) {
      return [];
    }
    const correctSet = new Set(locateCorrectIds);
    const foundSet = new Set(recallFoundIds);
    const revSet = new Set(recallRevealedIds);

    return allDistrictsData.districts.filter((d) => {
      return (
        d.code === selectedId ||
        d.code === hoveredId ||
        d.code === locateWrongFlashId ||
        (mode === 'locate' && (correctSet.has(d.code) || hintMatchId === d.code)) ||
        (mode === 'recall' && (foundSet.has(d.code) || revSet.has(d.code)))
      );
    });
  }, [
    scope,
    focusedProvinceCode,
    country,
    allDistrictsData,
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

  const showWorldAtlas = showHome || (!focusedProvinceCode && !focusedDistrictCode);

  const worldCapitalsList = useMemo(() => {
    if (!showHome && country === 'WORLD' && isCapitalsMode) {
      return visibleCities;
    }
    return [];
  }, [showHome, country, isCapitalsMode, visibleCities]);

  // Clean filtered World countries for active labels
  void getActiveWorldCountryList;

  return (
    <>
      <color attach="background" args={[palette.floor]} />

      <ambientLight intensity={theme === 'dark' ? 0.78 : 0.94} />
      <hemisphereLight
        args={[
          theme === 'dark' ? '#E2E8F0' : '#FFFFFF',
          theme === 'dark' ? '#1E3A5F' : '#94A3B8',
          theme === 'dark' ? 0.88 : 0.95,
        ]}
      />
      <directionalLight
        position={[280, 340, 260]}
        intensity={theme === 'dark' ? 0.95 : 0.85}
        color="#FFFDF7"
      />
      <directionalLight
        position={[-280, 220, -240]}
        intensity={theme === 'dark' ? 0.72 : 0.65}
        color="#E0F2FE"
      />
      <directionalLight
        position={[0, -200, 260]}
        intensity={theme === 'dark' ? 0.35 : 0.28}
        color="#93C5FD"
      />

      {/* 3D SPHERICAL GLOBE VIEW */}
      {isGlobeView && (
        <GlobeLayer
          countries={worldData.countries}
          extraTerritories={worldData.extraTerritories}
          cities={worldCapitalsList}
          showHome={showHome}
          showLabels={showLabels}
          showMastery={showMastery}
          theme={theme}
          uiLang={uiLang}
          mode={mode}
          worldFilter={worldFilter}
          worldZoneFilter={worldZoneFilter}
          selectedId={selectedId}
          hoveredId={hoveredId}
          hoveredCityId={hoveredCityId}
          neighborHovered={neighborHovered}
          selectedComingSoon={selectedComingSoon}
          hoveredComingSoon={hoveredComingSoon}
          locateCorrectIds={locateCorrectIds}
          locateWrongFlashId={locateWrongFlashId}
          hintCode={hintMatchId}
          recallFoundIds={recallFoundIds}
          recallRevealedIds={recallRevealedIds}
          locateDoneSet={locateDoneSet}
          recallDoneSet={recallDoneSet}
          onSelectCountry={handleWorldCountrySelect}
          onHoverCountry={(item) => {
            setNeighborHovered(item?.playableCode ?? null);
            setHoveredComingSoon(item && !item.playableCode ? item : null);
            setHoveredId(item?.code ?? null);
          }}
          onHoverCity={setHoveredCityId}
          onSelectCityParent={handleSelectCityParent}
        />
      )}

      {/* FLAT 3D OCEAN STAGE + WORLD ATLAS */}
      {!isGlobeView && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-144, -0.05, 0]}>
            <planeGeometry args={[10000, 5600]} />
            <meshStandardMaterial
              color={theme === 'dark' ? '#0C1623' : '#DCE6F0'}
              roughness={0.95}
              metalness={0.05}
            />
          </mesh>

          {showWorldAtlas && (
            <WorldAtlasLayer
              countries={worldData.countries}
              extraTerritories={worldData.extraTerritories}
              activeCountry={country}
              scope={scope}
              showHome={showHome}
              showLabels={showLabels}
              showMastery={showMastery}
              mode={mode}
              worldFilter={worldFilter}
              worldZoneFilter={worldZoneFilter}
              unitH={unitH}
              theme={theme}
              uiLang={uiLang}
              selectedId={selectedId}
              hoveredId={hoveredId}
              neighborHovered={neighborHovered}
              hoveredComingSoon={hoveredComingSoon}
              selectedComingSoon={selectedComingSoon}
              locateCorrectIds={locateCorrectIds}
              locateWrongFlashId={locateWrongFlashId}
              hintCode={hintMatchId}
              recallFoundIds={recallFoundIds}
              recallRevealedIds={recallRevealedIds}
              locateDoneSet={locateDoneSet}
              recallDoneSet={recallDoneSet}
              onHoverPlayable={setNeighborHovered}
              onActivatePlayable={(c) => void setCountry(c, 'all')}
              onHoverWorldCountry={(item) => {
                setHoveredComingSoon(item && !item.playableCode ? item : null);
                setHoveredId(item?.code ?? null);
              }}
              onSelectWorldCountry={handleWorldCountrySelect}
            />
          )}
        </>
      )}

      {/* LEVEL 1: BATCHED PROVINCES / STATES / REGIONS + ACTIVE HIGHLIGHT OVERLAYS */}
      {!isGlobeView && isProvinceLikeScope && provinceList.length > 0 && (
        <>
          <MergedMapLayer
            items={mergedProvinceItems}
            country={country}
            unitH={unitH}
            regionFilter={regionFilter}
            regionColors={palette.regionColors}
            dimColor={palette.dim}
            borderColor={palette.border}
            customColorsById={provinceCustomColors}
            onSelect={handleSelect}
            onHover={setHoveredId}
          />
          {highlightedProvinceOverlays.map((prov) => {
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

            let color = palette.hover;
            let targetHeight = unitH * 1.65;
            if (isLocateCorrect || isRecallFound) {
              color = palette.correct;
              targetHeight = unitH * 1.9;
            } else if (isRecallRevealed) {
              color = palette.revealed;
              targetHeight = unitH * 1.55;
            }
            if (isHinted) {
              color = palette.hint;
              targetHeight = unitH * 1.75;
            }
            if (isSelected && mode === 'explore') {
              color = palette.selected;
              targetHeight = unitH * 2.1;
            } else if (isHovered && !(isLocateCorrect || isRecallFound)) {
              targetHeight = unitH * 1.75;
            }
            if (isWrong) {
              color = palette.wrong;
              targetHeight = unitH * 1.45;
            }

            const cap = isCapitalsMode ? capitalByParentMap.get(prov.code) : undefined;
            const allowLabel =
              mode === 'explore'
                ? isSelected || isHovered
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
                key={`p-ov-${prov.code}`}
                id={prov.code}
                country={country}
                geometry={prov.geometry}
                centroid={prov.centroid}
                targetHeight={targetHeight}
                targetColor={color}
                borderColor={palette.borderActive}
                dimmed={false}
                isOverlay
                labelText={labelMain}
                labelSubtext={labelSub}
                showLabel={allowLabel}
                isHighlightedLabel={isSelected || isHovered}
                theme={theme}
                onSelect={handleSelect}
                onHover={setHoveredId}
              />
            );
          })}

          {mode === 'explore' &&
            showLabels &&
            !isCapitalsMode &&
            provinceList
              .filter(
                (p) =>
                  (regionFilter === 'all' || p.regionCode === regionFilter) &&
                  p.code !== selectedId &&
                  p.code !== hoveredId,
              )
              .map((p) => (
                <Html
                  key={`plbl-${p.code}`}
                  position={projectToWorld(
                    p.centroid[0],
                    p.centroid[1],
                    unitH * 1.25,
                    country,
                  )}
                  center
                  zIndexRange={[7, 0]}
                  style={{ pointerEvents: 'none' }}
                >
                  <div className={`map-3d-label ${theme}`}>
                    <span className="map-3d-label-main">{p.name[uiLang]}</span>
                  </div>
                </Html>
              ))}
        </>
      )}

      {/* LEVEL 2A: NATIONAL THAILAND 928 DISTRICTS (BATCHED + HIGHLIGHT OVERLAYS) */}
      {!isGlobeView &&
        scope === 'districts' &&
        !focusedProvinceCode &&
        country === 'TH' && (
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
                  isOverlay
                  labelText={uiLang === 'th' ? dist.name.th : dist.name.en}
                  labelSubtext={
                    dist.provinceName ? dist.provinceName[uiLang] : undefined
                  }
                  showLabel={
                    isSelected ||
                    isHovered ||
                    isLocateCorrect ||
                    isRecallFound ||
                    isRecallRevealed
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

      {/* LEVEL 2B: PER-PROVINCE DISTRICTS OR ALL LAOS 148 DISTRICTS */}
      {!isGlobeView &&
        scope === 'districts' &&
        (focusedProvinceCode || country === 'LA') &&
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

      {/* LEVEL 3A: NATIONAL THAILAND 7,425 SUBDISTRICT SHAPES */}
      {!isGlobeView &&
        scope === 'subdistricts' &&
        !focusedProvinceCode &&
        country === 'TH' && (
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
                  isOverlay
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
      {!isGlobeView &&
        scope === 'subdistricts' &&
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
          const isHinted = mode === 'locate' && hintMatchId === shape.shapeId;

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

      {/* 3D CRYSTAL CAPITAL BEACONS (FLAT WORLD CAPITALS & ALL 24 COUNTRY CAPITALS) */}
      {!isGlobeView && visibleCities.length > 0 && (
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

      <CameraRig isGlobeView={isGlobeView} />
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
        frameloop="demand"
        dpr={[1, 1.75]}
        camera={{ position: [-42, 185, 570], fov: 42, near: 2, far: 9500 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <SceneContent />
      </Canvas>
    </div>
  );
};
