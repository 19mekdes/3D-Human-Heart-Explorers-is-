import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { CardiacCycleState } from '../../utils/cardiacMath';
import { HeartPartId, ViewMode } from '../../types/heart';
import { createMyocardiumBumpTexture } from './ProceduralTextures';
import { HeartValves } from './HeartValves';
import {
  ChamberShapeParams,
  createExternalChamberGeometry,
  createThickCutawayChamberGeometry,
} from './HeartGeometryBuilder';

interface HeartModelProps {
  cycleRef: React.MutableRefObject<CardiacCycleState>;
  selectedPart: HeartPartId | null;
  hoveredPart: HeartPartId | null;
  viewMode: ViewMode;
  onSelect: (part: HeartPartId) => void;
  onHover: (part: HeartPartId | null) => void;
}

export function HeartModel({
  cycleRef,
  selectedPart,
  hoveredPart,
  viewMode,
  onSelect,
  onHover,
}: HeartModelProps) {
  const rightAtriumRef = useRef<THREE.Group>(null);
  const leftAtriumRef = useRef<THREE.Group>(null);
  const rightVentricleRef = useRef<THREE.Group>(null);
  const leftVentricleRef = useRef<THREE.Group>(null);
  const aortaRef = useRef<THREE.Group>(null);
  const pulmonaryArteryRef = useRef<THREE.Group>(null);
  const coronaryRef = useRef<THREE.Group>(null);

  const bumpMap = useMemo(() => createMyocardiumBumpTexture(), []);

  const geometries = useMemo(() => {
    const rvParams: ChamberShapeParams = {
      rx: 0.64,
      ry: 0.94,
      rz: 0.58,
      wallThickness: 0.085,
      apexTaper: 0.62,
      apexShiftX: 0.34,
      apexShiftZ: 0.06,
      septalFlattenSide: 1,
      outflowShiftX: 0.14,
      outflowShiftZ: 0.16,
    };

    const lvParams: ChamberShapeParams = {
      rx: 0.68,
      ry: 1.08,
      rz: 0.62,
      wallThickness: 0.18, // Thickest myocardial wall (~2.5x RV)
      apexTaper: 0.74,
      apexShiftX: 0.24,
      apexShiftZ: 0.14,
      septalFlattenSide: -1,
    };

    const raParams: ChamberShapeParams = {
      rx: 0.48,
      ry: 0.49,
      rz: 0.45,
      wallThickness: 0.065,
      septalFlattenSide: 1,
    };

    const laParams: ChamberShapeParams = {
      rx: 0.46,
      ry: 0.44,
      rz: 0.42,
      wallThickness: 0.07,
      septalFlattenSide: -1,
    };

    const rvOuter = createExternalChamberGeometry(rvParams);
    const rvCut = createThickCutawayChamberGeometry(rvParams);

    const lvOuter = createExternalChamberGeometry(lvParams);
    const lvCut = createThickCutawayChamberGeometry(lvParams);

    const raOuter = createExternalChamberGeometry(raParams);
    const raCut = createThickCutawayChamberGeometry(raParams);

    const laOuter = createExternalChamberGeometry(laParams);
    const laCut = createThickCutawayChamberGeometry(laParams);

    // Great Vessel Curves
    const aortaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.12, 0.18, 0.08),
      new THREE.Vector3(0.06, 0.92, 0.16),
      new THREE.Vector3(0.16, 1.56, 0.02),
      new THREE.Vector3(0.24, 1.72, -0.18),
      new THREE.Vector3(0.24, 1.22, -0.56),
      new THREE.Vector3(0.18, -0.1, -0.68),
      new THREE.Vector3(0.08, -1.78, -0.52),
    ]);
    const aortaGeo = new THREE.TubeGeometry(aortaCurve, 64, 0.21, 22, false);

    // Three aortic arch branches
    const brachioGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.02, 1.54, 0.06),
        new THREE.Vector3(-0.18, 1.98, 0.02),
        new THREE.Vector3(-0.28, 2.28, 0.0),
      ]),
      18,
      0.078,
      14,
      false
    );
    const carotidGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.18, 1.69, -0.08),
        new THREE.Vector3(0.22, 2.08, -0.06),
        new THREE.Vector3(0.26, 2.34, -0.06),
      ]),
      18,
      0.062,
      14,
      false
    );
    const subclavianGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.26, 1.64, -0.26),
        new THREE.Vector3(0.45, 2.02, -0.26),
        new THREE.Vector3(0.62, 2.24, -0.26),
      ]),
      18,
      0.064,
      14,
      false
    );

    // Pulmonary Trunk & Left/Right Branches
    const pulmTrunkGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.22, 0.28, 0.42),
        new THREE.Vector3(-0.14, 0.78, 0.34),
        new THREE.Vector3(-0.04, 1.12, 0.14),
      ]),
      28,
      0.19,
      20,
      false
    );
    const pulmLeftGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.04, 1.12, 0.14),
        new THREE.Vector3(0.55, 1.16, -0.06),
        new THREE.Vector3(1.52, 1.04, -0.28),
      ]),
      24,
      0.135,
      16,
      false
    );
    const pulmRightGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.04, 1.12, 0.14),
        new THREE.Vector3(-0.68, 1.12, -0.14),
        new THREE.Vector3(-1.52, 1.02, -0.36),
      ]),
      24,
      0.135,
      16,
      false
    );

    // Superior & Inferior Vena Cava
    const svcGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.88, 0.75, 0.08),
        new THREE.Vector3(-0.92, 1.48, 0.04),
        new THREE.Vector3(-0.9, 2.02, -0.02),
      ]),
      24,
      0.17,
      18,
      false
    );
    const svcLeftGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.9, 1.92, -0.01),
        new THREE.Vector3(-0.42, 2.22, -0.04),
        new THREE.Vector3(0.18, 2.34, -0.05),
      ]),
      18,
      0.098,
      14,
      false
    );
    const svcRightGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.9, 1.92, -0.01),
        new THREE.Vector3(-1.12, 2.28, -0.03),
      ]),
      14,
      0.098,
      14,
      false
    );
    const ivcGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.86, 0.14, -0.08),
        new THREE.Vector3(-0.92, -0.85, -0.26),
        new THREE.Vector3(-0.92, -1.85, -0.34),
      ]),
      24,
      0.18,
      18,
      false
    );

    // Four Pulmonary Veins
    const pvLeftSup = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.92, 0.62, -0.18),
        new THREE.Vector3(1.52, 0.72, -0.24),
        new THREE.Vector3(1.88, 0.78, -0.3),
      ]),
      18,
      0.086,
      14,
      false
    );
    const pvLeftInf = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.9, 0.44, -0.22),
        new THREE.Vector3(1.48, 0.42, -0.28),
        new THREE.Vector3(1.84, 0.44, -0.34),
      ]),
      18,
      0.082,
      14,
      false
    );
    const pvRightSup = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.45, 0.58, -0.32),
        new THREE.Vector3(-0.35, 0.62, -0.36),
        new THREE.Vector3(-1.38, 0.68, -0.36),
        new THREE.Vector3(-1.82, 0.72, -0.38),
      ]),
      24,
      0.082,
      14,
      false
    );
    const pvRightInf = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.45, 0.4, -0.34),
        new THREE.Vector3(-0.35, 0.42, -0.38),
        new THREE.Vector3(-1.35, 0.44, -0.38),
        new THREE.Vector3(-1.78, 0.45, -0.4),
      ]),
      24,
      0.078,
      14,
      false
    );

    // Epicardial Coronary Arteries & Great Cardiac Vein hugging the 3D surface
    const ladGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.08, 0.25, 0.42),
        new THREE.Vector3(0.06, -0.18, 0.68),
        new THREE.Vector3(0.16, -0.68, 0.66),
        new THREE.Vector3(0.44, -1.24, 0.42),
      ]),
      32,
      0.032,
      10,
      false
    );
    const ladBranchGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.1, -0.34, 0.68),
        new THREE.Vector3(0.45, -0.62, 0.66),
        new THREE.Vector3(0.68, -0.94, 0.48),
      ]),
      18,
      0.02,
      8,
      false
    );
    const lcxGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.12, 0.26, 0.36),
        new THREE.Vector3(0.56, 0.14, 0.56),
        new THREE.Vector3(0.95, -0.14, 0.34),
        new THREE.Vector3(1.02, -0.52, -0.12),
      ]),
      28,
      0.026,
      10,
      false
    );
    const rcaGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.14, 0.24, 0.44),
        new THREE.Vector3(-0.56, 0.1, 0.6),
        new THREE.Vector3(-0.88, -0.32, 0.42),
        new THREE.Vector3(-0.68, -0.82, 0.28),
      ]),
      28,
      0.028,
      10,
      false
    );
    const greatVeinGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.48, -1.18, 0.38),
        new THREE.Vector3(0.16, -0.64, 0.64),
        new THREE.Vector3(0.1, -0.14, 0.65),
        new THREE.Vector3(0.52, 0.1, 0.52),
      ]),
      24,
      0.022,
      8,
      false
    );

    return {
      rvOuter,
      rvCut,
      lvOuter,
      lvCut,
      raOuter,
      raCut,
      laOuter,
      laCut,
      aortaGeo,
      brachioGeo,
      carotidGeo,
      subclavianGeo,
      pulmTrunkGeo,
      pulmLeftGeo,
      pulmRightGeo,
      svcGeo,
      svcLeftGeo,
      svcRightGeo,
      ivcGeo,
      pvLeftSup,
      pvLeftInf,
      pvRightSup,
      pvRightInf,
      ladGeo,
      ladBranchGeo,
      lcxGeo,
      rcaGeo,
      greatVeinGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      bumpMap.dispose();
      Object.values(geometries).forEach((geo) => geo.dispose());
    };
  }, [bumpMap, geometries]);

  useFrame(() => {
    const { atrialContraction, ventricularContraction, vesselPulse } =
      cycleRef.current;

    const aScale = 1 - atrialContraction * 0.088;
    const vScaleXZ = 1 - ventricularContraction * 0.095;
    const vScaleY = 1 - ventricularContraction * 0.055;
    const vesselScale = 1 + vesselPulse * 0.05;

    if (rightAtriumRef.current) {
      rightAtriumRef.current.scale.set(aScale, aScale, aScale);
    }
    if (leftAtriumRef.current) {
      leftAtriumRef.current.scale.set(aScale, aScale, aScale);
    }
    if (rightVentricleRef.current) {
      rightVentricleRef.current.scale.set(vScaleXZ, vScaleY, vScaleXZ);
      rightVentricleRef.current.rotation.y = ventricularContraction * 0.045;
    }
    if (leftVentricleRef.current) {
      leftVentricleRef.current.scale.set(vScaleXZ, vScaleY, vScaleXZ);
      leftVentricleRef.current.rotation.y = ventricularContraction * 0.045;
    }
    if (coronaryRef.current) {
      coronaryRef.current.scale.set(vScaleXZ, vScaleY, vScaleXZ);
      coronaryRef.current.rotation.y = ventricularContraction * 0.045;
    }
    if (aortaRef.current) {
      aortaRef.current.scale.set(vesselScale, 1, vesselScale);
    }
    if (pulmonaryArteryRef.current) {
      pulmonaryArteryRef.current.scale.set(vesselScale, 1, vesselScale);
    }
  });

  const makeHandlers = (part: HeartPartId) => ({
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      onSelect(part);
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      onHover(part);
      document.body.style.cursor = 'pointer';
    },
    onPointerOut: () => {
      onHover(null);
      document.body.style.cursor = 'auto';
    },
  });

  const isInternal = viewMode === 'internal';

  const getHighlightProps = (
    part: HeartPartId,
    baseColor: string,
    hoverTint: string
  ) => {
    const active = selectedPart === part;
    const hovered = hoveredPart === part;
    return {
      color: active || hovered ? hoverTint : baseColor,
      emissive: active || hovered ? hoverTint : '#1c050a',
      emissiveIntensity: active ? 0.5 : hovered ? 0.24 : 0.07,
    };
  };

  return (
    <group name="anatomical-heart-root">
      {/* ================= RIGHT ATRIUM ================= */}
      <group
        ref={rightAtriumRef}
        position={[-0.82, 0.46, 0.14]}
        {...makeHandlers('right-atrium')}
      >
        <mesh
          geometry={isInternal ? geometries.raCut : geometries.raOuter}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            {...getHighlightProps('right-atrium', '#7e2a45', '#60a5fa')}
            bumpMap={bumpMap}
            bumpScale={0.018}
            roughness={0.38}
            clearcoat={0.48}
            clearcoatRoughness={0.24}
          />
        </mesh>
        {!isInternal && (
          <mesh position={[0.24, 0.18, 0.34]} rotation={[0.35, 0.45, -0.5]}>
            <capsuleGeometry args={[0.14, 0.24, 10, 18]} />
            <meshPhysicalMaterial
              {...getHighlightProps('right-atrium', '#87314e', '#60a5fa')}
              bumpMap={bumpMap}
              bumpScale={0.014}
              roughness={0.4}
              clearcoat={0.45}
            />
          </mesh>
        )}
      </group>

      {/* ================= LEFT ATRIUM ================= */}
      <group
        ref={leftAtriumRef}
        position={[0.74, 0.54, -0.14]}
        {...makeHandlers('left-atrium')}
      >
        <mesh
          geometry={isInternal ? geometries.laCut : geometries.laOuter}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            {...getHighlightProps('left-atrium', '#a12538', '#f87171')}
            bumpMap={bumpMap}
            bumpScale={0.018}
            roughness={0.36}
            clearcoat={0.5}
            clearcoatRoughness={0.22}
          />
        </mesh>
        {!isInternal && (
          <mesh position={[-0.22, 0.12, 0.34]} rotation={[0.22, -0.5, 0.62]}>
            <capsuleGeometry args={[0.12, 0.22, 10, 18]} />
            <meshPhysicalMaterial
              {...getHighlightProps('left-atrium', '#aa293c', '#f87171')}
              bumpMap={bumpMap}
              bumpScale={0.014}
              roughness={0.38}
              clearcoat={0.45}
            />
          </mesh>
        )}
      </group>

      {/* ================= RIGHT VENTRICLE ================= */}
      <group
        ref={rightVentricleRef}
        position={[-0.34, -0.54, 0.24]}
        rotation={[0.04, 0, 0.16]}
        {...makeHandlers('right-ventricle')}
      >
        <mesh
          geometry={isInternal ? geometries.rvCut : geometries.rvOuter}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            {...getHighlightProps('right-ventricle', '#8e2135', '#60a5fa')}
            bumpMap={bumpMap}
            bumpScale={0.024}
            roughness={0.36}
            clearcoat={0.52}
            clearcoatRoughness={0.22}
          />
        </mesh>
        {/* Papillary muscles inside Right Ventricle (Internal View) */}
        {isInternal && (
          <group position={[0.06, -0.38, -0.05]}>
            <mesh position={[-0.14, 0, 0.04]} rotation={[0.1, 0, 0.2]}>
              <coneGeometry args={[0.055, 0.26, 10]} />
              <meshPhysicalMaterial color="#7f1d2e" roughness={0.48} />
            </mesh>
            <mesh position={[0.08, 0.04, -0.06]} rotation={[-0.1, 0, -0.15]}>
              <coneGeometry args={[0.05, 0.24, 10]} />
              <meshPhysicalMaterial color="#7f1d2e" roughness={0.48} />
            </mesh>
          </group>
        )}
      </group>

      {/* ================= LEFT VENTRICLE ================= */}
      <group
        ref={leftVentricleRef}
        position={[0.38, -0.62, 0.08]}
        rotation={[0.05, 0, 0.15]}
        {...makeHandlers('left-ventricle')}
      >
        <mesh
          geometry={isInternal ? geometries.lvCut : geometries.lvOuter}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            {...getHighlightProps('left-ventricle', '#a61c31', '#f87171')}
            bumpMap={bumpMap}
            bumpScale={0.026}
            roughness={0.34}
            clearcoat={0.55}
            clearcoatRoughness={0.2}
          />
        </mesh>
        {/* Papillary muscles inside Left Ventricle (Internal View) */}
        {isInternal && (
          <group position={[0.05, -0.44, -0.04]}>
            <mesh position={[-0.1, 0.02, -0.05]} rotation={[0.1, 0, 0.15]}>
              <coneGeometry args={[0.065, 0.3, 12]} />
              <meshPhysicalMaterial color="#881337" roughness={0.46} />
            </mesh>
            <mesh position={[0.12, 0.04, 0.04]} rotation={[-0.1, 0, -0.18]}>
              <coneGeometry args={[0.06, 0.28, 12]} />
              <meshPhysicalMaterial color="#881337" roughness={0.46} />
            </mesh>
          </group>
        )}
      </group>

      {/* ================= INTERVENTRICULAR & INTERATRIAL SEPTUM (Internal View) ================= */}
      {isInternal && (
        <group name="cardiac-septum">
          <mesh position={[0.02, -0.58, 0.12]} rotation={[0.04, 0, 0.16]}>
            <capsuleGeometry args={[0.11, 1.05, 12, 20]} />
            <meshPhysicalMaterial
              color="#9f1b32"
              bumpMap={bumpMap}
              bumpScale={0.02}
              roughness={0.42}
              clearcoat={0.35}
            />
          </mesh>
          <mesh position={[-0.04, 0.48, 0.0]} rotation={[0, 0, 0.08]}>
            <capsuleGeometry args={[0.08, 0.54, 10, 16]} />
            <meshPhysicalMaterial
              color="#881e37"
              bumpMap={bumpMap}
              bumpScale={0.015}
              roughness={0.45}
              clearcoat={0.3}
            />
          </mesh>
        </group>
      )}

      {/* ================= EPICARDIAL CORONARY VESSELS (External View) ================= */}
      {!isInternal && (
        <group ref={coronaryRef} name="coronary-arteries">
          <mesh geometry={geometries.ladGeo}>
            <meshPhysicalMaterial
              color="#dc2626"
              roughness={0.3}
              clearcoat={0.6}
            />
          </mesh>
          <mesh geometry={geometries.ladBranchGeo}>
            <meshPhysicalMaterial
              color="#dc2626"
              roughness={0.3}
              clearcoat={0.6}
            />
          </mesh>
          <mesh geometry={geometries.lcxGeo}>
            <meshPhysicalMaterial
              color="#dc2626"
              roughness={0.3}
              clearcoat={0.6}
            />
          </mesh>
          <mesh geometry={geometries.rcaGeo}>
            <meshPhysicalMaterial
              color="#dc2626"
              roughness={0.3}
              clearcoat={0.6}
            />
          </mesh>
          <mesh geometry={geometries.greatVeinGeo}>
            <meshPhysicalMaterial
              color="#2563eb"
              roughness={0.35}
              clearcoat={0.5}
            />
          </mesh>
        </group>
      )}

      {/* ================= AORTA ================= */}
      <group ref={aortaRef} {...makeHandlers('aorta')}>
        <mesh geometry={geometries.aortaGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            {...getHighlightProps('aorta', '#c22436', '#fca5a5')}
            bumpMap={bumpMap}
            bumpScale={0.012}
            roughness={0.34}
            clearcoat={0.5}
            transparent={isInternal}
            opacity={isInternal ? 0.44 : 1}
            depthWrite={!isInternal}
          />
        </mesh>
        <mesh geometry={geometries.brachioGeo}>
          <meshPhysicalMaterial
            {...getHighlightProps('aorta', '#c22436', '#fca5a5')}
            roughness={0.35}
            clearcoat={0.45}
            transparent={isInternal}
            opacity={isInternal ? 0.58 : 1}
          />
        </mesh>
        <mesh geometry={geometries.carotidGeo}>
          <meshPhysicalMaterial
            {...getHighlightProps('aorta', '#c22436', '#fca5a5')}
            roughness={0.35}
            clearcoat={0.45}
            transparent={isInternal}
            opacity={isInternal ? 0.58 : 1}
          />
        </mesh>
        <mesh geometry={geometries.subclavianGeo}>
          <meshPhysicalMaterial
            {...getHighlightProps('aorta', '#c22436', '#fca5a5')}
            roughness={0.35}
            clearcoat={0.45}
            transparent={isInternal}
            opacity={isInternal ? 0.58 : 1}
          />
        </mesh>
      </group>

      {/* ================= PULMONARY ARTERY ================= */}
      <group ref={pulmonaryArteryRef} {...makeHandlers('pulmonary-artery')}>
        <mesh geometry={geometries.pulmTrunkGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            {...getHighlightProps('pulmonary-artery', '#3b5ea3', '#93c5fd')}
            bumpMap={bumpMap}
            bumpScale={0.012}
            roughness={0.36}
            clearcoat={0.45}
            transparent={isInternal}
            opacity={isInternal ? 0.44 : 1}
            depthWrite={!isInternal}
          />
        </mesh>
        <mesh geometry={geometries.pulmLeftGeo}>
          <meshPhysicalMaterial
            {...getHighlightProps('pulmonary-artery', '#3b5ea3', '#93c5fd')}
            roughness={0.36}
            clearcoat={0.45}
            transparent={isInternal}
            opacity={isInternal ? 0.54 : 1}
          />
        </mesh>
        <mesh geometry={geometries.pulmRightGeo}>
          <meshPhysicalMaterial
            {...getHighlightProps('pulmonary-artery', '#3b5ea3', '#93c5fd')}
            roughness={0.36}
            clearcoat={0.45}
            transparent={isInternal}
            opacity={isInternal ? 0.54 : 1}
          />
        </mesh>
      </group>

      {/* ================= SUPERIOR & INFERIOR VENA CAVA ================= */}
      <group {...makeHandlers('vena-cava')}>
        <mesh geometry={geometries.svcGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            {...getHighlightProps('vena-cava', '#2d4d91', '#93c5fd')}
            bumpMap={bumpMap}
            bumpScale={0.01}
            roughness={0.4}
            clearcoat={0.4}
            transparent={isInternal}
            opacity={isInternal ? 0.46 : 1}
            depthWrite={!isInternal}
          />
        </mesh>
        <mesh geometry={geometries.svcLeftGeo}>
          <meshPhysicalMaterial
            {...getHighlightProps('vena-cava', '#2d4d91', '#93c5fd')}
            roughness={0.4}
            clearcoat={0.4}
            transparent={isInternal}
            opacity={isInternal ? 0.58 : 1}
          />
        </mesh>
        <mesh geometry={geometries.svcRightGeo}>
          <meshPhysicalMaterial
            {...getHighlightProps('vena-cava', '#2d4d91', '#93c5fd')}
            roughness={0.4}
            clearcoat={0.4}
            transparent={isInternal}
            opacity={isInternal ? 0.58 : 1}
          />
        </mesh>
        <mesh geometry={geometries.ivcGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            {...getHighlightProps('vena-cava', '#2d4d91', '#93c5fd')}
            bumpMap={bumpMap}
            bumpScale={0.01}
            roughness={0.4}
            clearcoat={0.4}
            transparent={isInternal}
            opacity={isInternal ? 0.46 : 1}
            depthWrite={!isInternal}
          />
        </mesh>
      </group>

      {/* ================= PULMONARY VEINS ================= */}
      <group {...makeHandlers('pulmonary-veins')}>
        {[
          geometries.pvLeftSup,
          geometries.pvLeftInf,
          geometries.pvRightSup,
          geometries.pvRightInf,
        ].map((geo, i) => (
          <mesh key={i} geometry={geo} castShadow receiveShadow>
            <meshPhysicalMaterial
              {...getHighlightProps('pulmonary-veins', '#bd3042', '#fca5a5')}
              roughness={0.36}
              clearcoat={0.45}
              transparent={isInternal}
              opacity={isInternal ? 0.58 : 1}
            />
          </mesh>
        ))}
      </group>

      {/* ================= ANIMATED HEART VALVES ================= */}
      <HeartValves
        cycleRef={cycleRef}
        selectedPart={selectedPart}
        hoveredPart={hoveredPart}
        viewMode={viewMode}
        onSelect={onSelect}
        onHover={onHover}
      />
    </group>
  );
}
