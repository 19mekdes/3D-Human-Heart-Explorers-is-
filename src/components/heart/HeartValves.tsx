import { useRef } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { CardiacCycleState } from '../../utils/cardiacMath';
import { HeartPartId, ViewMode } from '../../types/heart';

interface HeartValvesProps {
  cycleRef: React.MutableRefObject<CardiacCycleState>;
  selectedPart: HeartPartId | null;
  hoveredPart: HeartPartId | null;
  viewMode: ViewMode;
  onSelect: (part: HeartPartId) => void;
  onHover: (part: HeartPartId | null) => void;
}

interface SingleValveProps {
  position: [number, number, number];
  rotation: [number, number, number];
  radius: number;
  leaflets: 2 | 3;
  direction: 1 | -1; // 1 = opens downward (AV), -1 = opens upward (Semilunar)
  isAV: boolean;
  cycleRef: React.MutableRefObject<CardiacCycleState>;
  isHighlighted: boolean;
  isDimmed: boolean;
  onClick: (e: ThreeEvent<MouseEvent>) => void;
  onPointerOver: (e: ThreeEvent<PointerEvent>) => void;
  onPointerOut: () => void;
}

function AnatomicalValve({
  position,
  rotation,
  radius,
  leaflets,
  direction,
  isAV,
  cycleRef,
  isHighlighted,
  isDimmed,
  onClick,
  onPointerOver,
  onPointerOut,
}: SingleValveProps) {
  const leafletRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame(() => {
    const openAmount = isAV
      ? cycleRef.current.avValveOpen
      : cycleRef.current.semilunarValveOpen;

    // Angle in radians: closed ~0.08 rad, open ~0.95 rad
    const swingAngle = (0.06 + openAmount * 0.92) * direction;

    leafletRefs.current.forEach((group) => {
      if (group) {
        group.rotation.x = swingAngle;
      }
    });
  });

  const angles =
    leaflets === 3
      ? [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3]
      : [0, Math.PI];

  const baseColor = isHighlighted ? '#fde047' : '#f1e4d1';
  const emissiveColor = isHighlighted ? '#ca8a04' : '#4a3525';
  const emissiveIntensity = isHighlighted ? 0.65 : 0.12;
  const opacity = isDimmed ? 0.35 : 0.96;

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={onClick}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
    >
      {/* Fibrous valve annulus ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, radius * 0.16, 12, 28]} />
        <meshPhysicalMaterial
          color={isHighlighted ? '#facc15' : '#e2cfc0'}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
          roughness={0.38}
          clearcoat={0.3}
          transparent={isDimmed}
          opacity={opacity}
        />
      </mesh>

      {/* Valve cusps / leaflets */}
      {angles.map((angle, idx) => (
        <group key={idx} rotation={[0, angle, 0]}>
          <group
            position={[0, 0, radius * 0.85]}
            ref={(el) => {
              leafletRefs.current[idx] = el;
            }}
          >
            <mesh position={[0, 0, -radius * 0.45]} scale={[1, 0.16, 1]}>
              <cylinderGeometry
                args={[radius * 0.48, radius * 0.22, radius * 0.14, 14]}
              />
              <meshPhysicalMaterial
                color={baseColor}
                emissive={emissiveColor}
                emissiveIntensity={emissiveIntensity}
                roughness={0.32}
                clearcoat={0.4}
                side={THREE.DoubleSide}
                transparent
                opacity={isDimmed ? 0.35 : 0.92}
              />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

export function HeartValves({
  cycleRef,
  selectedPart,
  hoveredPart,
  viewMode,
  onSelect,
  onHover,
}: HeartValvesProps) {
  const isSelected = selectedPart === 'heart-valves';
  const isHovered = hoveredPart === 'heart-valves';
  const isHighlighted = isSelected || isHovered;
  // Slightly soften visibility in external mode so valves sit cleanly inside
  const isDimmed = viewMode === 'external' && !isHighlighted;

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect('heart-valves');
  };

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover('heart-valves');
    document.body.style.cursor = 'pointer';
  };

  const handleOut = () => {
    onHover(null);
    document.body.style.cursor = 'auto';
  };

  return (
    <group name="heart-valves-group">
      {/* 1. Tricuspid Valve (Right Atrium -> Right Ventricle, 3 leaflets) */}
      <AnatomicalValve
        position={[-0.62, -0.02, 0.24]}
        rotation={[0.18, 0, 0.32]}
        radius={0.18}
        leaflets={3}
        direction={1}
        isAV={true}
        cycleRef={cycleRef}
        isHighlighted={isHighlighted}
        isDimmed={isDimmed}
        onClick={handleClick}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
      />

      {/* 2. Pulmonary Valve (Right Ventricle -> Pulmonary Artery, 3 semilunar cusps) */}
      <AnatomicalValve
        position={[-0.2, 0.36, 0.4]}
        rotation={[-0.22, 0, -0.18]}
        radius={0.15}
        leaflets={3}
        direction={-1}
        isAV={false}
        cycleRef={cycleRef}
        isHighlighted={isHighlighted}
        isDimmed={isDimmed}
        onClick={handleClick}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
      />

      {/* 3. Mitral / Bicuspid Valve (Left Atrium -> Left Ventricle, 2 leaflets) */}
      <AnatomicalValve
        position={[0.6, 0.04, -0.02]}
        rotation={[0.12, 0, -0.28]}
        radius={0.18}
        leaflets={2}
        direction={1}
        isAV={true}
        cycleRef={cycleRef}
        isHighlighted={isHighlighted}
        isDimmed={isDimmed}
        onClick={handleClick}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
      />

      {/* 4. Aortic Valve (Left Ventricle -> Aorta, 3 semilunar cusps) */}
      <AnatomicalValve
        position={[0.12, 0.25, 0.08]}
        rotation={[-0.1, 0, 0.14]}
        radius={0.15}
        leaflets={3}
        direction={-1}
        isAV={false}
        cycleRef={cycleRef}
        isHighlighted={isHighlighted}
        isDimmed={isDimmed}
        onClick={handleClick}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
      />
    </group>
  );
}
