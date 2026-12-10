import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useTerraStore } from '../store/useTerraStore';
import { buildExtrudedGeo, projectToWorld } from '../utils/geoTo3d';
import type { GeoPolygonGeometry, RiverItem } from '../types/geo';

interface BlockVisualProps {
  id: string;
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
      () => buildExtrudedGeo(geometry),
      [geometry],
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
      () => projectToWorld(centroid[0], centroid[1], targetHeight * 1.18),
      [centroid, targetHeight],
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

const RiverMesh: React.FC<{
  river: RiverItem;
  yPos: number;
  radius: number;
  theme: 'dark' | 'light';
  uiLang: 'th' | 'en';
  showLabel: boolean;
  isHovered: boolean;
  onHover: (id: string | null) => void;
}> = React.memo(
  ({ river, yPos, radius, theme, uiLang, showLabel, isHovered, onHover }) => {
    const tubeGeo = useMemo(() => {
      if (river.coordinates.length < 2) return null;
      const pts = river.coordinates.map(([lon, lat]) => {
        const [wx, , wz] = projectToWorld(lon, lat, yPos);
        return new THREE.Vector3(wx, yPos, wz);
      });
      const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35);
      return new THREE.TubeGeometry(curve, 64, radius, 6, false);
    }, [river.coordinates, yPos, radius]);

    useEffect(() => {
      return () => {
        tubeGeo?.dispose();
      };
    }, [tubeGeo]);

    if (!tubeGeo) return null;

    const mid = river.coordinates[Math.floor(river.coordinates.length / 2)];
    const labelPos = projectToWorld(mid[0], mid[1], yPos + radius * 2.5);

    return (
      <group>
        <mesh
          geometry={tubeGeo}
          scale={[1, 0.28, 1]}
          onPointerOver={(e) => {
            e.stopPropagation();
            onHover(river.id);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            onHover(null);
          }}
        >
          <meshStandardMaterial
            color={
              isHovered
                ? '#7DD3FC'
                : theme === 'dark'
                  ? '#38BDF8'
                  : '#0284C7'
            }
            emissive={theme === 'dark' ? '#0EA5E9' : '#0369A1'}
            emissiveIntensity={isHovered ? 0.65 : theme === 'dark' ? 0.32 : 0.14}
            roughness={0.2}
            metalness={0.15}
            transparent
            opacity={isHovered ? 0.96 : 0.85}
          />
        </mesh>

        {(showLabel || isHovered) && (
          <Html
            position={labelPos}
            center
            zIndexRange={[9, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div className={`river-3d-label ${theme}`}>
              {river.name[uiLang]}
            </div>
          </Html>
        )}
      </group>
    );
  },
);

RiverMesh.displayName = 'RiverMesh';

const CameraRig: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const cameraPreset = useTerraStore((s) => s.cameraPreset);
  const showHome = useTerraStore((s) => s.showHome);

  const isFlying = useRef(false);
  const goalPos = useRef(new THREE.Vector3(...cameraPreset.position));
  const goalTarget = useRef(new THREE.Vector3(...cameraPreset.target));

  // Optical centering offset: push 3D map cleanly out from behind the left sidebar on desktop!
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (showHome) {
      cam.clearViewOffset();
    } else if (size.width > 768) {
      // Sidebar occupies ~344px on the left; negative x-offset shifts rendered map rightward
      const shiftX = -Math.round(Math.min(185, size.width * 0.145));
      cam.setViewOffset(size.width, size.height, shiftX, 0, size.width, size.height);
    } else {
      // On mobile, shift slightly upward away from bottom sheet
      cam.setViewOffset(size.width, size.height, 0, 12, size.width, size.height);
    }
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height, showHome]);

  useEffect(() => {
    goalPos.current.set(...cameraPreset.position);
    goalTarget.current.set(...cameraPreset.target);
    isFlying.current = true;
  }, [cameraPreset]);

  useFrame((_, delta) => {
    if (!isFlying.current || !controlsRef.current) return;
    const alpha = Math.min(1, delta * 5.8);
    camera.position.lerp(goalPos.current, alpha);
    controlsRef.current.target.lerp(goalTarget.current, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(goalPos.current) < 0.05 &&
      controlsRef.current.target.distanceTo(goalTarget.current) < 0.05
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
      minDistance={0.35}
      maxDistance={1200}
      minPolarAngle={0.1}
      maxPolarAngle={Math.PI / 2.22}
      rotateSpeed={0.78}
      zoomSpeed={1.0}
      panSpeed={0.9}
      onStart={() => {
        isFlying.current = false;
      }}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
    />
  );
};

const SceneContent: React.FC = () => {
  const {
    thailandData,
    centralDistrictsData,
    activeProvince,
    theme,
    uiLang,
    mode,
    scope,
    regionFilter,
    focusedProvinceCode,
    focusedDistrictCode,
    districtFilter,
    selectedId,
    hoveredId,
    hoveredRiverId,
    showLabels,
    showRivers,
    showRiverLabels,
    showMastery,
    locateQueue,
    locateIndex,
    locateCorrectIds,
    locateWrongFlashId,
    locateHintActive,
    recallFoundIds,
    recallRevealedIds,
    progress,
    cameraPreset,
    setSelectedId,
    setHoveredId,
    setHoveredRiverId,
    submitLocateClick,
    getCurrentProgressKey,
  } = useTerraStore();

  const unitH = Math.max(0.035, cameraPreset.span * 0.022);
  const riverRadius = Math.max(0.015, cameraPreset.span * 0.0036);

  const subdistrictMap = useMemo(() => {
    const map = new Map<string, { th: string; en: string }>();
    if (!activeProvince) return map;
    for (const s of activeProvince.subdistricts) {
      map.set(s.code, s.name);
    }
    return map;
  }, [activeProvince]);

  const currentTargetCode =
    mode === 'locate' && locateIndex < locateQueue.length
      ? locateQueue[locateIndex]
      : null;

  const hintMatchId = useMemo(() => {
    if (!locateHintActive || !currentTargetCode) return null;
    if (scope === 'provinces' || scope === 'districts') return currentTargetCode;
    if (activeProvince) {
      const sub = activeProvince.subdistricts.find(
        (s) => s.code === currentTargetCode,
      );
      return sub?.shapeId ?? null;
    }
    return null;
  }, [locateHintActive, currentTargetCode, scope, activeProvince]);

  const progKey = getCurrentProgressKey();
  const levelProg = progress[progKey] ?? {
    explored: [],
    locateDone: [],
    recallDone: [],
  };
  const exploredSet = useMemo(() => new Set(levelProg.explored), [levelProg.explored]);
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

  const palette =
    theme === 'dark'
      ? {
          regionColors: {
            '1': '#1B3B48', // North
            '2': '#1D4D58', // Central (highlighted teal-slate)
            '3': '#1C3F3D', // Northeast
            '4': '#1E344D', // East
            '5': '#223647', // West
            '6': '#184454', // South
          } as Record<string, string>,
          baseA: '#1E3A4C',
          baseB: '#1A4552',
          baseOuter: '#1A2D3D',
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
          } as Record<string, string>,
          baseA: '#CBD5E1',
          baseB: '#B8D4D6',
          baseOuter: '#DCE3EC',
          hover: '#0D9488',
          selected: '#EA580C',
          correct: '#059669',
          revealed: '#D97706',
          wrong: '#DC2626',
          hint: '#F97316',
          border: '#64748B',
          borderActive: '#0F172A',
          floor: '#E6ECF2',
        };

  const districtList =
    focusedProvinceCode && activeProvince
      ? activeProvince.districts
      : centralDistrictsData.districts;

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

      {/* Wide Studio Stage Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <circleGeometry args={[750, 64]} />
        <meshStandardMaterial
          color={theme === 'dark' ? '#0E1824' : '#DCE5EE'}
          roughness={0.95}
          metalness={0.05}
        />
      </mesh>

      {/* Lineup of 13 Major Rivers of Thailand */}
      {showRivers &&
        thailandData.rivers.map((river) => (
          <RiverMesh
            key={river.id}
            river={river}
            yPos={unitH * 0.92}
            radius={riverRadius}
            theme={theme}
            uiLang={uiLang}
            showLabel={showRiverLabels}
            isHovered={hoveredRiverId === river.id}
            onHover={setHoveredRiverId}
          />
        ))}

      {/* LEVEL 1: THAILAND 77 PROVINCES (6 REGIONS) */}
      {scope === 'provinces' &&
        thailandData.provinces.map((prov, idx) => {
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
            } else if (exploredSet.has(prov.code)) {
              targetHeight = unitH * 1.25;
              color = palette.revealed;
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

          const allowLabel =
            mode === 'explore'
              ? showLabels || isSelected || isHovered
              : isLocateCorrect || isRecallFound || isRecallRevealed;

          return (
            <MapBlock
              key={prov.code}
              id={prov.code}
              geometry={prov.geometry}
              centroid={prov.centroid}
              targetHeight={inFilter ? targetHeight : unitH * 0.45}
              targetColor={color}
              borderColor={
                isSelected || isHovered ? palette.borderActive : palette.border
              }
              dimmed={!inFilter}
              labelText={uiLang === 'th' ? prov.name.th : prov.name.en}
              labelSubtext={
                isSelected || isHovered
                  ? uiLang === 'th'
                    ? prov.name.en
                    : prov.name.th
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

      {/* LEVEL 2: DISTRICTS (PROVINCIAL OR CENTRAL 232) */}
      {scope === 'districts' &&
        districtList.map((dist, idx) => {
          const inFilter =
            !focusedProvinceCode ||
            districtFilter === 'all' ||
            (districtFilter === 'inner' && dist.isInnerCore) ||
            (districtFilter === 'outer' && !dist.isInnerCore);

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

          let color = dist.isInnerCore
            ? idx % 2 === 0
              ? palette.baseA
              : palette.baseB
            : palette.baseOuter;

          let targetHeight = unitH * (dist.isInnerCore ? 1.05 : 0.85) + (idx % 3) * unitH * 0.06;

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
            } else if (exploredSet.has(dist.code)) {
              targetHeight = unitH * 1.25;
              color = palette.revealed;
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

      {/* LEVEL 3: SUBDISTRICTS OF ACTIVE PROVINCE */}
      {scope === 'subdistricts' &&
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
            } else if (exploredSet.has(code)) {
              targetHeight = unitH * 1.25;
              color = palette.revealed;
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
              : anyLocateCorrect || anyRecallFound || anyRecallRevealed);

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

      <CameraRig />
    </>
  );
};

export const Map3D: React.FC = () => {
  const theme = useTerraStore((s) => s.theme);

  return (
    <div className={`map-canvas-wrap ${theme}`}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 420, 320], fov: 42, near: 0.05, far: 3000 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <SceneContent />
      </Canvas>
    </div>
  );
};
