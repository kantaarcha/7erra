import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useTerraStore } from '../store/useTerraStore';
import { buildExtrudedGeo, projectToWorld } from '../utils/geoTo3d';
import type { GeoPolygonGeometry } from '../types/geo';

interface BlockVisualProps {
  id: string;
  geometry: GeoPolygonGeometry;
  centroid: [number, number];
  baseHeight: number;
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
    const currentHeight = useRef(0.25);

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
      () => projectToWorld(centroid[0], centroid[1], targetHeight + 0.22),
      [centroid, targetHeight],
    );

    return (
      <group>
        <group
          ref={groupRef}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[1, 1, 0.25]}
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
              roughness={0.48}
              metalness={0.08}
              transparent={dimmed}
              opacity={dimmed ? 0.35 : 1}
            />
          </mesh>
          <lineSegments geometry={borderGeometry}>
            <lineBasicMaterial
              color={borderColor}
              transparent
              opacity={dimmed ? 0.2 : 0.72}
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

const ChaoPhrayaRiver: React.FC<{
  coordinates: [number, number][];
  theme: 'dark' | 'light';
}> = React.memo(({ coordinates, theme }) => {
  const tubeGeo = useMemo(() => {
    if (coordinates.length < 2) return null;
    const pts = coordinates.map(([lon, lat]) => {
      const [wx, , wz] = projectToWorld(lon, lat, 0.36);
      return new THREE.Vector3(wx, 0.36, wz);
    });
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.3);
    return new THREE.TubeGeometry(curve, 120, 0.065, 8, false);
  }, [coordinates]);

  useEffect(() => {
    return () => {
      tubeGeo?.dispose();
    };
  }, [tubeGeo]);

  if (!tubeGeo) return null;

  return (
    <mesh geometry={tubeGeo} scale={[1, 0.25, 1]} receiveShadow>
      <meshStandardMaterial
        color={theme === 'dark' ? '#38BDF8' : '#0284C7'}
        emissive={theme === 'dark' ? '#0EA5E9' : '#0369A1'}
        emissiveIntensity={theme === 'dark' ? 0.35 : 0.12}
        roughness={0.2}
        metalness={0.15}
        transparent
        opacity={0.86}
      />
    </mesh>
  );
});

ChaoPhrayaRiver.displayName = 'ChaoPhrayaRiver';

const CameraRig: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const cameraPreset = useTerraStore((s) => s.cameraPreset);

  const isFlying = useRef(false);
  const goalPos = useRef(new THREE.Vector3(...cameraPreset.position));
  const goalTarget = useRef(new THREE.Vector3(...cameraPreset.target));

  useEffect(() => {
    goalPos.current.set(...cameraPreset.position);
    goalTarget.current.set(...cameraPreset.target);
    isFlying.current = true;
  }, [cameraPreset]);

  useFrame((_, delta) => {
    if (!isFlying.current || !controlsRef.current) return;
    const alpha = Math.min(1, delta * 5.5);
    camera.position.lerp(goalPos.current, alpha);
    controlsRef.current.target.lerp(goalTarget.current, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(goalPos.current) < 0.03 &&
      controlsRef.current.target.distanceTo(goalTarget.current) < 0.03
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
      minDistance={1.5}
      maxDistance={32}
      minPolarAngle={0.12}
      maxPolarAngle={Math.PI / 2.25}
      rotateSpeed={0.78}
      zoomSpeed={0.95}
      panSpeed={0.85}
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
    provinceCode,
    dataset,
    theme,
    uiLang,
    mode,
    scope,
    districtFilter,
    focusedDistrictCode,
    selectedId,
    hoveredId,
    showLabels,
    showRiver,
    showMastery,
    locateQueue,
    locateIndex,
    locateCorrectIds,
    locateWrongFlashId,
    locateHintActive,
    recallFoundIds,
    recallRevealedIds,
    progress,
    setSelectedId,
    setHoveredId,
    submitLocateClick,
  } = useTerraStore();

  const subdistrictMap = useMemo(() => {
    const map = new Map<string, { th: string; en: string }>();
    if (!dataset) return map;
    for (const s of dataset.subdistricts) {
      map.set(s.code, s.name);
    }
    return map;
  }, [dataset]);

  const currentTargetCode =
    mode === 'locate' && locateIndex < locateQueue.length
      ? locateQueue[locateIndex]
      : null;

  const hintDistrictCode = useMemo(() => {
    if (!dataset || !locateHintActive || !currentTargetCode) return null;
    if (scope === 'districts') return currentTargetCode;
    const sub = dataset.subdistricts.find((s) => s.code === currentTargetCode);
    return sub?.districtCode ?? null;
  }, [locateHintActive, currentTargetCode, scope, dataset]);

  const levelProgress = progress[provinceCode][scope];
  const exploredSet = useMemo(
    () => new Set(levelProgress.explored),
    [levelProgress.explored],
  );
  const locateDoneSet = useMemo(
    () => new Set(levelProgress.locateDone),
    [levelProgress.locateDone],
  );
  const recallDoneSet = useMemo(
    () => new Set(levelProgress.recallDone),
    [levelProgress.recallDone],
  );

  if (!dataset) return null;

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

  return (
    <>
      <color attach="background" args={[palette.floor]} />
      <fog attach="fog" args={[palette.floor, 22, 46]} />

      <ambientLight intensity={theme === 'dark' ? 0.65 : 0.85} />
      <directionalLight
        position={[12, 22, 10]}
        intensity={theme === 'dark' ? 1.25 : 1.05}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight
        position={[-10, 12, -10]}
        intensity={theme === 'dark' ? 0.42 : 0.35}
        color="#38BDF8"
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <circleGeometry args={[32, 64]} />
        <meshStandardMaterial
          color={theme === 'dark' ? '#0E1824' : '#DCE5EE'}
          roughness={0.95}
          metalness={0.05}
        />
      </mesh>

      {showRiver && (
        <ChaoPhrayaRiver coordinates={dataset.river.coordinates} theme={theme} />
      )}

      {scope === 'districts'
        ? dataset.districts.map((dist, idx) => {
            const inFilter =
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
            const isHinted =
              mode === 'locate' && hintDistrictCode === dist.code;

            let color = dist.isInnerCore
              ? idx % 2 === 0
                ? palette.baseA
                : palette.baseB
              : palette.baseOuter;

            const baseH = dist.isInnerCore ? 0.42 : 0.32;
            let targetHeight = baseH + (idx % 3) * 0.03;

            if (showMastery && mode === 'explore') {
              const hasLocate = locateDoneSet.has(dist.code);
              const hasRecall = recallDoneSet.has(dist.code);
              const hasExplore = exploredSet.has(dist.code);
              if (hasLocate && hasRecall) {
                targetHeight = 1.02;
                color = palette.correct;
              } else if (hasLocate || hasRecall) {
                targetHeight = 0.72;
                color = palette.hover;
              } else if (hasExplore) {
                targetHeight = 0.52;
                color = palette.revealed;
              }
            }

            if (isLocateCorrect || isRecallFound) {
              color = palette.correct;
              targetHeight = 0.86;
            } else if (isRecallRevealed) {
              color = palette.revealed;
              targetHeight = 0.68;
            }

            if (isHinted) {
              color = palette.hint;
              targetHeight = 0.75;
            }
            if (isSelected && mode === 'explore') {
              color = palette.selected;
              targetHeight = 0.96;
            } else if (isHovered && inFilter) {
              color = isLocateCorrect || isRecallFound ? palette.correct : palette.hover;
              targetHeight = Math.max(targetHeight, 0.68) + 0.14;
            }
            if (isWrong) {
              color = palette.wrong;
              targetHeight = 0.62;
            }

            const allowLabel =
              mode === 'explore'
                ? showLabels || isSelected || isHovered
                : isLocateCorrect || isRecallFound || isRecallRevealed;

            const labelText =
              uiLang === 'th' ? dist.name.th : dist.name.en;
            const labelSub =
              isSelected || isHovered
                ? uiLang === 'th'
                  ? dist.name.en
                  : dist.name.th
                : undefined;

            return (
              <MapBlock
                key={dist.code}
                id={dist.code}
                geometry={dist.geometry}
                centroid={dist.centroid}
                baseHeight={baseH}
                targetHeight={inFilter ? targetHeight : 0.18}
                targetColor={color}
                borderColor={
                  isSelected || isHovered ? palette.borderActive : palette.border
                }
                dimmed={!inFilter}
                labelText={labelText}
                labelSubtext={labelSub}
                showLabel={inFilter && allowLabel}
                isHighlightedLabel={isSelected || isHovered}
                theme={theme}
                onSelect={handleSelect}
                onHover={setHoveredId}
              />
            );
          })
        : dataset.subdistrictShapes.map((shape, idx) => {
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
              mode === 'locate' &&
              currentTargetCode !== null &&
              shape.codes.includes(currentTargetCode) &&
              locateHintActive;

            let color = idx % 2 === 0 ? palette.baseA : palette.baseB;
            let targetHeight = isActiveDistrict ? 0.42 + (idx % 3) * 0.025 : 0.14;

            if (showMastery && mode === 'explore' && isActiveDistrict) {
              const code = shape.codes[0];
              const hasLocate = locateDoneSet.has(code);
              const hasRecall = recallDoneSet.has(code);
              const hasExplore = exploredSet.has(code);
              if (hasLocate && hasRecall) {
                targetHeight = 1.02;
                color = palette.correct;
              } else if (hasLocate || hasRecall) {
                targetHeight = 0.72;
                color = palette.hover;
              } else if (hasExplore) {
                targetHeight = 0.52;
                color = palette.revealed;
              }
            }

            if (anyLocateCorrect || anyRecallFound) {
              color = palette.correct;
              targetHeight = 0.86;
            } else if (anyRecallRevealed) {
              color = palette.revealed;
              targetHeight = 0.68;
            }
            if (isHinted) {
              color = palette.hint;
              targetHeight = 0.78;
            }
            if (isSelected && mode === 'explore') {
              color = palette.selected;
              targetHeight = 0.96;
            } else if (isHovered && isActiveDistrict) {
              color =
                anyLocateCorrect || anyRecallFound ? palette.correct : palette.hover;
              targetHeight = Math.max(targetHeight, 0.66) + 0.14;
            }
            if (isWrong) {
              color = palette.wrong;
              targetHeight = 0.62;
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
                baseHeight={0.4}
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
        camera={{ position: [0, 14.5, 12.2], fov: 42, near: 0.1, far: 120 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <SceneContent />
      </Canvas>
    </div>
  );
};
