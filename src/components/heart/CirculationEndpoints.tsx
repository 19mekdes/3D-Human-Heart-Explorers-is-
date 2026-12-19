import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { createLungGeometry } from './HeartGeometryBuilder';

interface CirculationEndpointsProps {
  activeStageStep: number;
  showLabels: boolean;
}

/**
 * 3D anatomical capillary-exchange nodes representing the Lungs (Stage 8)
 * and the Systemic Body Capillaries (Stages 1 & 15) around the heart.
 */
export function CirculationEndpoints({
  activeStageStep,
  showLabels,
}: CirculationEndpointsProps) {
  const lungsActive = activeStageStep === 8;
  const bodyActive = activeStageStep === 1 || activeStageStep === 15;

  const leftLungRef = useRef<THREE.Mesh>(null);
  const rightLungRef = useRef<THREE.Mesh>(null);
  const bodyRef = useRef<THREE.Mesh>(null);

  const leftLungGeo = useMemo(() => createLungGeometry('left'), []);
  const rightLungGeo = useMemo(() => createLungGeometry('right'), []);

  useEffect(() => {
    return () => {
      leftLungGeo.dispose();
      rightLungGeo.dispose();
    };
  }, [leftLungGeo, rightLungGeo]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const breath = 1 + Math.sin(t * 1.4) * 0.04;

    if (leftLungRef.current) {
      const s = lungsActive ? breath * 1.07 : breath;
      leftLungRef.current.scale.setScalar(s);
    }
    if (rightLungRef.current) {
      const s = lungsActive ? breath * 1.07 : breath;
      rightLungRef.current.scale.setScalar(s);
    }
    if (bodyRef.current) {
      const s = bodyActive ? 1.1 + Math.sin(t * 4) * 0.05 : 1;
      bodyRef.current.scale.set(s * 1.45, s * 0.6, s * 0.9);
    }
  });

  return (
    <group name="circulation-endpoints">
      {/* Left Lung 3D Lobe */}
      <group position={[2.28, 0.86, -0.35]}>
        <mesh ref={leftLungRef} geometry={leftLungGeo}>
          <meshPhysicalMaterial
            color={lungsActive ? '#c084fc' : '#64748b'}
            emissive={lungsActive ? '#a855f7' : '#1e293b'}
            emissiveIntensity={lungsActive ? 0.5 : 0.14}
            roughness={0.35}
            clearcoat={0.35}
            transparent
            opacity={lungsActive ? 0.44 : 0.22}
          />
        </mesh>
        {showLabels && (
          <Html position={[0, 0.86, 0]} center distanceFactor={8.5}>
            <div
              className={`pointer-events-none select-none rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap backdrop-blur-md transition-all ${
                lungsActive
                  ? 'border-purple-400/80 bg-purple-950/85 text-purple-100 shadow-lg shadow-purple-500/25'
                  : 'border-slate-600/60 bg-slate-900/75 text-slate-300'
              }`}
            >
              Left Lung (O₂ Exchange)
            </div>
          </Html>
        )}
      </group>

      {/* Right Lung 3D Lobe */}
      <group position={[-2.28, 0.86, -0.4]}>
        <mesh ref={rightLungRef} geometry={rightLungGeo}>
          <meshPhysicalMaterial
            color={lungsActive ? '#c084fc' : '#64748b'}
            emissive={lungsActive ? '#a855f7' : '#1e293b'}
            emissiveIntensity={lungsActive ? 0.5 : 0.14}
            roughness={0.35}
            clearcoat={0.35}
            transparent
            opacity={lungsActive ? 0.44 : 0.22}
          />
        </mesh>
        {showLabels && (
          <Html position={[0, 0.86, 0]} center distanceFactor={8.5}>
            <div
              className={`pointer-events-none select-none rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap backdrop-blur-md transition-all ${
                lungsActive
                  ? 'border-purple-400/80 bg-purple-950/85 text-purple-100 shadow-lg shadow-purple-500/25'
                  : 'border-slate-600/60 bg-slate-900/75 text-slate-300'
              }`}
            >
              Right Lung (O₂ Exchange)
            </div>
          </Html>
        )}
      </group>

      {/* Body (Systemic Capillary Bed) Node */}
      <group position={[0, -2.35, -0.28]}>
        <mesh ref={bodyRef}>
          <sphereGeometry args={[0.36, 24, 24]} />
          <meshPhysicalMaterial
            color={bodyActive ? '#fb7185' : '#475569'}
            emissive={
              activeStageStep === 15
                ? '#ef4444'
                : activeStageStep === 1
                  ? '#3b82f6'
                  : '#1e293b'
            }
            emissiveIntensity={bodyActive ? 0.55 : 0.15}
            roughness={0.38}
            transparent
            opacity={bodyActive ? 0.45 : 0.22}
          />
        </mesh>
        {showLabels && (
          <Html position={[0, -0.45, 0]} center distanceFactor={8.5}>
            <div
              className={`pointer-events-none select-none rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap backdrop-blur-md transition-all ${
                bodyActive
                  ? 'border-sky-400/80 bg-slate-950/90 text-sky-100 shadow-lg shadow-sky-500/25'
                  : 'border-slate-600/60 bg-slate-900/75 text-slate-300'
              }`}
            >
              Body (Systemic Capillaries)
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
