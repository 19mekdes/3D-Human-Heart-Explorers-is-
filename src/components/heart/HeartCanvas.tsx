import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { HeartPartId, ViewMode } from '../../types/heart';
import { getStageForProgress } from '../../data/heartData';
import { CardiacCycleState, computeCardiacCycle } from '../../utils/cardiacMath';
import { HeartModel } from './HeartModel';
import { BloodFlowSystem } from './BloodFlowSystem';
import { CirculationEndpoints } from './CirculationEndpoints';
import { AnatomicalLabels } from './AnatomicalLabels';

interface HeartCanvasProps {
  autoRotate: boolean;
  isPlaying: boolean;
  effectiveSpeed: number;
  viewMode: ViewMode;
  showLabels: boolean;
  selectedPart: HeartPartId | null;
  hoveredPart: HeartPartId | null;
  activeStageStep: number;
  resetCameraCounter: number;
  restartCounter: number;
  jumpProgressRequest: { progress: number; nonce: number } | null;
  onSelectPart: (part: HeartPartId | null) => void;
  onHoverPart: (part: HeartPartId | null) => void;
  onStageStepChange: (step: number) => void;
  onPhaseNameChange: (phaseName: CardiacCycleState['phaseName']) => void;
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(2.05, 0.65, 5.45);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.0, 0);

interface SceneControllerProps {
  autoRotate: boolean;
  isPlaying: boolean;
  effectiveSpeed: number;
  resetCameraCounter: number;
  restartCounter: number;
  jumpProgressRequest: { progress: number; nonce: number } | null;
  cycleRef: React.MutableRefObject<CardiacCycleState>;
  flowProgressRef: React.MutableRefObject<number>;
  onStageStepChange: (step: number) => void;
  onPhaseNameChange: (phaseName: CardiacCycleState['phaseName']) => void;
}

function SceneController({
  autoRotate,
  isPlaying,
  effectiveSpeed,
  resetCameraCounter,
  restartCounter,
  jumpProgressRequest,
  cycleRef,
  flowProgressRef,
  onStageStepChange,
  onPhaseNameChange,
}: SceneControllerProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const distance = Math.min(14, Math.max(7.6, 8.2 * size.height / size.width));
  const home = DEFAULT_CAMERA_POS.clone().setLength(distance);
  useEffect(() => {
    camera.position.copy(DEFAULT_CAMERA_POS.clone().setLength(distance));
    controlsRef.current?.target.copy(DEFAULT_TARGET);
    controlsRef.current?.update();
  }, [camera, distance]);
  const rawBeatPhaseRef = useRef(0);
  const lastStageStepRef = useRef(1);
  const lastPhaseNameRef = useRef<CardiacCycleState['phaseName']>('Atrial Systole');
  const isResettingCameraRef = useRef(false);

  // Trigger smooth camera reset
  useEffect(() => {
    if (resetCameraCounter > 0) {
      isResettingCameraRef.current = true;
    }
  }, [resetCameraCounter]);

  // Restart blood flow to Stage 1 (Body)
  useEffect(() => {
    if (restartCounter > 0) {
      flowProgressRef.current = 0.005;
      rawBeatPhaseRef.current = 0;
      const stage = getStageForProgress(0.005);
      lastStageStepRef.current = stage.step;
      onStageStepChange(stage.step);
    }
  }, [restartCounter, flowProgressRef, onStageStepChange]);

  // Jump to a specific circulation stage when clicked in the UI
  useEffect(() => {
    if (jumpProgressRequest) {
      flowProgressRef.current = jumpProgressRequest.progress;
      const stage = getStageForProgress(jumpProgressRequest.progress);
      lastStageStepRef.current = stage.step;
      onStageStepChange(stage.step);
    }
  }, [jumpProgressRequest, flowProgressRef, onStageStepChange]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    if (isPlaying) {
      // Base rate: 72 BPM = 1.2 beats/sec
      rawBeatPhaseRef.current =
        (rawBeatPhaseRef.current + delta * 1.2 * effectiveSpeed) % 1;
      cycleRef.current = computeCardiacCycle(rawBeatPhaseRef.current);

      if (cycleRef.current.phaseName !== lastPhaseNameRef.current) {
        lastPhaseNameRef.current = cycleRef.current.phaseName;
        onPhaseNameChange(cycleRef.current.phaseName);
      }

      // Full 15-stage loop takes ~20s at 1.0x speed so learners can track every stage
      flowProgressRef.current =
        (flowProgressRef.current + delta * 0.05 * effectiveSpeed) % 1;
      const stage = getStageForProgress(flowProgressRef.current);
      if (stage.step !== lastStageStepRef.current) {
        lastStageStepRef.current = stage.step;
        onStageStepChange(stage.step);
      }
    }

    // Smooth camera reset interpolation
    if (isResettingCameraRef.current && controlsRef.current) {
      camera.position.lerp(home, 0.12);
      controlsRef.current.target.lerp(DEFAULT_TARGET, 0.12);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(home) < 0.02 &&
        controlsRef.current.target.distanceTo(DEFAULT_TARGET) < 0.02
      ) {
        camera.position.copy(home);
        controlsRef.current.target.copy(DEFAULT_TARGET);
        controlsRef.current.update();
        isResettingCameraRef.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      autoRotate={autoRotate}
      autoRotateSpeed={1.4}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enableZoom
      enablePan
      enableRotate
      minDistance={3.0}
      maxDistance={18}
      minPolarAngle={0.08}
      maxPolarAngle={Math.PI - 0.08}
      onStart={() => {
        isResettingCameraRef.current = false;
      }}
    />
  );
}

export function HeartCanvas({
  autoRotate,
  isPlaying,
  effectiveSpeed,
  viewMode,
  showLabels,
  selectedPart,
  hoveredPart,
  activeStageStep,
  resetCameraCounter,
  restartCounter,
  jumpProgressRequest,
  onSelectPart,
  onHoverPart,
  onStageStepChange,
  onPhaseNameChange,
}: HeartCanvasProps) {
  const cycleRef = useRef<CardiacCycleState>(computeCardiacCycle(0));
  const flowProgressRef = useRef<number>(0.01);

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [2.05, 0.65, 5.45], fov: 42, near: 0.1, far: 100 }}
      onPointerMissed={() => onSelectPart(null)}
      className="h-full w-full touch-none"
    >

      <fog attach="fog" args={['#060C1A', 12, 26]} />

      {/* Medical Studio Lighting */}
      <ambientLight intensity={0.45} />
      <hemisphereLight
        args={['#dbeafe', '#1e1b4b', 0.55]}
        position={[0, 6, 0]}
      />
      <directionalLight
        position={[4, 6, 5]}
        intensity={1.55}
        color="#fff5f5"
      />
      <directionalLight
        position={[-5, 2, -4]}
        intensity={0.75}
        color="#93c5fd"
      />
      <pointLight position={[0, -3.5, 3]} intensity={0.45} color="#fda4af" />

      {/* Self-contained procedural environment reflections (no external CDN fetch) */}
      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#fff1f2"
          scale={[6, 4, 1]}
          position={[3, 4, 4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#bfdbfe"
          scale={[6, 4, 1]}
          position={[-4, 2, 3]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={0.9}
          color="#e2e8f0"
          scale={5}
          position={[0, 5, -3]}
          target={[0, 0, 0]}
        />
      </Environment>

      <SceneController autoRotate={autoRotate}
        isPlaying={isPlaying}
        effectiveSpeed={effectiveSpeed}
        resetCameraCounter={resetCameraCounter}
        restartCounter={restartCounter}
        jumpProgressRequest={jumpProgressRequest}
        cycleRef={cycleRef}
        flowProgressRef={flowProgressRef}
        onStageStepChange={onStageStepChange}
        onPhaseNameChange={onPhaseNameChange}
      />

      <group position={[0, 0.05, 0]}>
        <HeartModel
          cycleRef={cycleRef}
          selectedPart={selectedPart}
          hoveredPart={hoveredPart}
          viewMode={viewMode}
          onSelect={(part) => onSelectPart(part)}
          onHover={onHoverPart}
        />

        <BloodFlowSystem
          flowProgressRef={flowProgressRef}
          viewMode={viewMode}
          isPlaying={isPlaying}
        />

        <CirculationEndpoints
          activeStageStep={activeStageStep}
          showLabels={showLabels}
        />

        <AnatomicalLabels
          visible={showLabels}
          selectedPart={selectedPart}
          onSelect={(part) => onSelectPart(part)}
        />
      </group>

      {/* Subtle 3D Spatial Depth Base Ring */}
      <group position={[0, -2.85, -0.25]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <ringGeometry args={[1.65, 1.7, 64]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.18}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh>
          <ringGeometry args={[2.35, 2.38, 64]} />
          <meshBasicMaterial
            color="#64748b"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </Canvas>
  );
}

