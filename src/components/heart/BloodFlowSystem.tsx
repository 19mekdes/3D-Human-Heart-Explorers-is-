import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  getBloodColorAtProgress,
  PRIMARY_CIRCULATION_CURVE,
  RIGHT_LUNG_CURVE,
  SVC_RETURN_CURVE,
} from '../../utils/cardiacMath';
import { ViewMode } from '../../types/heart';

interface BloodFlowSystemProps {
  flowProgressRef: React.MutableRefObject<number>;
  viewMode: ViewMode;
  isPlaying: boolean;
}

const PRIMARY_PARTICLE_COUNT = 110;
const SVC_PARTICLE_COUNT = 18;
const RIGHT_LUNG_PARTICLE_COUNT = 26;
const PRIMARY_ARROW_COUNT = 18;
const SECONDARY_ARROW_COUNT = 6;

const UP_VEC = new THREE.Vector3(0, 1, 0);

export function BloodFlowSystem({
  flowProgressRef,
  viewMode,
}: BloodFlowSystemProps) {
  const primaryMeshRef = useRef<THREE.InstancedMesh>(null);
  const svcMeshRef = useRef<THREE.InstancedMesh>(null);
  const rightLungMeshRef = useRef<THREE.InstancedMesh>(null);
  const arrowMeshRef = useRef<THREE.InstancedMesh>(null);
  const secArrowMeshRef = useRef<THREE.InstancedMesh>(null);
  const leadTracerRef = useRef<THREE.Mesh>(null);
  const leadRingRef = useRef<THREE.Mesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempPos = useMemo(() => new THREE.Vector3(), []);
  const tempTan = useMemo(() => new THREE.Vector3(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);
  const blueColor = useMemo(() => new THREE.Color('#3b82f6'), []);
  const redColor = useMemo(() => new THREE.Color('#ef4444'), []);
  const whiteColor = useMemo(() => new THREE.Color('#ffffff'), []);
  const tempQuat = useMemo(() => new THREE.Quaternion(), []);

  // Subtle flow pathway guide tube geometries
  const guideTubes = useMemo(() => {
    const primaryGeo = new THREE.TubeGeometry(
      PRIMARY_CIRCULATION_CURVE,
      140,
      0.022,
      8,
      true
    );
    const svcGeo = new THREE.TubeGeometry(SVC_RETURN_CURVE, 36, 0.016, 6, false);
    const rightLungGeo = new THREE.TubeGeometry(
      RIGHT_LUNG_CURVE,
      48,
      0.016,
      6,
      false
    );
    return { primaryGeo, svcGeo, rightLungGeo };
  }, []);

  useEffect(() => {
    return () => {
      guideTubes.primaryGeo.dispose();
      guideTubes.svcGeo.dispose();
      guideTubes.rightLungGeo.dispose();
    };
  }, [guideTubes]);

  useFrame(({ clock }) => {
    const baseOffset = flowProgressRef.current;
    const pulse = 1 + Math.sin(clock.getElapsedTime() * 5) * 0.14;

    // 1. Primary 15-stage closed loop particles
    if (primaryMeshRef.current) {
      for (let i = 0; i < PRIMARY_PARTICLE_COUNT; i++) {
        const t = (i / PRIMARY_PARTICLE_COUNT + baseOffset) % 1;
        PRIMARY_CIRCULATION_CURVE.getPointAt(t, tempPos);
        dummy.position.copy(tempPos);

        // Subtle organic jitter perpendicular to flow
        const wobble = Math.sin(i * 2.7 + baseOffset * 40) * 0.022;
        dummy.position.x += wobble;
        dummy.position.z += Math.cos(i * 1.9 + baseOffset * 30) * 0.018;

        const scale = viewMode === 'internal' ? 1.1 : 0.92;
        dummy.scale.setScalar(scale);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        primaryMeshRef.current.setMatrixAt(i, dummy.matrix);

        getBloodColorAtProgress(t, tempColor);
        primaryMeshRef.current.setColorAt(i, tempColor);
      }
      primaryMeshRef.current.instanceMatrix.needsUpdate = true;
      if (primaryMeshRef.current.instanceColor) {
        primaryMeshRef.current.instanceColor.needsUpdate = true;
      }
    }

    // 2. Superior Vena Cava tributary particles (always oxygen-poor blue)
    if (svcMeshRef.current) {
      for (let i = 0; i < SVC_PARTICLE_COUNT; i++) {
        const t = (i / SVC_PARTICLE_COUNT + baseOffset * 2.4) % 1;
        SVC_RETURN_CURVE.getPointAt(t, tempPos);
        dummy.position.copy(tempPos);
        dummy.scale.setScalar(viewMode === 'internal' ? 1.0 : 0.88);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        svcMeshRef.current.setMatrixAt(i, dummy.matrix);
        svcMeshRef.current.setColorAt(i, blueColor);
      }
      svcMeshRef.current.instanceMatrix.needsUpdate = true;
      if (svcMeshRef.current.instanceColor) {
        svcMeshRef.current.instanceColor.needsUpdate = true;
      }
    }

    // 3. Right Lung branch particles (blue -> oxygenation at t=0.5 -> red)
    if (rightLungMeshRef.current) {
      for (let i = 0; i < RIGHT_LUNG_PARTICLE_COUNT; i++) {
        const t = (i / RIGHT_LUNG_PARTICLE_COUNT + baseOffset * 1.8) % 1;
        RIGHT_LUNG_CURVE.getPointAt(t, tempPos);
        dummy.position.copy(tempPos);
        dummy.scale.setScalar(viewMode === 'internal' ? 1.0 : 0.88);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        rightLungMeshRef.current.setMatrixAt(i, dummy.matrix);

        if (t < 0.45) {
          tempColor.copy(blueColor);
        } else if (t < 0.58) {
          tempColor.copy(blueColor).lerp(redColor, (t - 0.45) / 0.13);
        } else {
          tempColor.copy(redColor);
        }
        rightLungMeshRef.current.setColorAt(i, tempColor);
      }
      rightLungMeshRef.current.instanceMatrix.needsUpdate = true;
      if (rightLungMeshRef.current.instanceColor) {
        rightLungMeshRef.current.instanceColor.needsUpdate = true;
      }
    }

    // 4. Directional 3D Flow Arrows along primary loop
    if (arrowMeshRef.current) {
      for (let i = 0; i < PRIMARY_ARROW_COUNT; i++) {
        const t = (i / PRIMARY_ARROW_COUNT + baseOffset * 0.6) % 1;
        PRIMARY_CIRCULATION_CURVE.getPointAt(t, tempPos);
        PRIMARY_CIRCULATION_CURVE.getTangentAt(t, tempTan);

        dummy.position.copy(tempPos);
        tempQuat.setFromUnitVectors(UP_VEC, tempTan.normalize());
        dummy.quaternion.copy(tempQuat);
        dummy.scale.setScalar(viewMode === 'internal' ? 1.15 : 1.0);
        dummy.updateMatrix();
        arrowMeshRef.current.setMatrixAt(i, dummy.matrix);

        getBloodColorAtProgress(t, tempColor);
        arrowMeshRef.current.setColorAt(i, tempColor);
      }
      arrowMeshRef.current.instanceMatrix.needsUpdate = true;
      if (arrowMeshRef.current.instanceColor) {
        arrowMeshRef.current.instanceColor.needsUpdate = true;
      }
    }

    // 5. Secondary Arrows along SVC & Right Lung branch
    if (secArrowMeshRef.current) {
      for (let i = 0; i < SECONDARY_ARROW_COUNT; i++) {
        const isSvc = i < 2;
        if (isSvc) {
          const t = ((i / 2 + baseOffset * 1.4) % 1) * 0.85 + 0.08;
          SVC_RETURN_CURVE.getPointAt(t, tempPos);
          SVC_RETURN_CURVE.getTangentAt(t, tempTan);
          tempColor.copy(blueColor);
        } else {
          const idx = i - 2;
          const t = ((idx / 4 + baseOffset * 1.1) % 1) * 0.86 + 0.07;
          RIGHT_LUNG_CURVE.getPointAt(t, tempPos);
          RIGHT_LUNG_CURVE.getTangentAt(t, tempTan);
          tempColor.copy(t < 0.5 ? blueColor : redColor);
        }
        dummy.position.copy(tempPos);
        tempQuat.setFromUnitVectors(UP_VEC, tempTan.normalize());
        dummy.quaternion.copy(tempQuat);
        dummy.scale.setScalar(0.92);
        dummy.updateMatrix();
        secArrowMeshRef.current.setMatrixAt(i, dummy.matrix);
        secArrowMeshRef.current.setColorAt(i, tempColor);
      }
      secArrowMeshRef.current.instanceMatrix.needsUpdate = true;
      if (secArrowMeshRef.current.instanceColor) {
        secArrowMeshRef.current.instanceColor.needsUpdate = true;
      }
    }

    // 6. Lead Blood Bolus Tracer (marks the active Stage 1..15)
    PRIMARY_CIRCULATION_CURVE.getPointAt(baseOffset % 1, tempPos);
    getBloodColorAtProgress(baseOffset % 1, tempColor);

    if (leadTracerRef.current) {
      leadTracerRef.current.position.copy(tempPos);
      leadTracerRef.current.scale.setScalar(pulse);
      const mat = leadTracerRef.current.material as THREE.MeshBasicMaterial;
      mat.color.copy(tempColor).lerp(whiteColor, 0.35);
    }
    if (leadRingRef.current) {
      leadRingRef.current.position.copy(tempPos);
      leadRingRef.current.lookAt(0, 0, 8);
      leadRingRef.current.scale.setScalar(pulse * 1.15);
      const mat = leadRingRef.current.material as THREE.MeshBasicMaterial;
      mat.color.copy(tempColor);
    }
  });

  const guideOpacity = viewMode === 'internal' ? 0.34 : 0.22;

  return (
    <group name="blood-flow-system">
      {/* Subtle glowing pathway tracks */}
      <mesh geometry={guideTubes.primaryGeo}>
        <meshBasicMaterial
          color="#94a3b8"
          transparent
          opacity={guideOpacity}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={guideTubes.svcGeo}>
        <meshBasicMaterial
          color="#60a5fa"
          transparent
          opacity={guideOpacity}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={guideTubes.rightLungGeo}>
        <meshBasicMaterial
          color="#94a3b8"
          transparent
          opacity={guideOpacity}
          depthWrite={false}
        />
      </mesh>

      {/* Primary blood particles */}
      <instancedMesh
        ref={primaryMeshRef}
        args={[undefined, undefined, PRIMARY_PARTICLE_COUNT]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.042, 10, 10]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* SVC tributary particles */}
      <instancedMesh
        ref={svcMeshRef}
        args={[undefined, undefined, SVC_PARTICLE_COUNT]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.036, 8, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* Right lung loop particles */}
      <instancedMesh
        ref={rightLungMeshRef}
        args={[undefined, undefined, RIGHT_LUNG_PARTICLE_COUNT]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.036, 8, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* Directional Arrows (Primary loop) */}
      <instancedMesh
        ref={arrowMeshRef}
        args={[undefined, undefined, PRIMARY_ARROW_COUNT]}
        frustumCulled={false}
      >
        <coneGeometry args={[0.068, 0.17, 10]} />
        <meshStandardMaterial
          emissive="#ffffff"
          emissiveIntensity={0.25}
          roughness={0.3}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Directional Arrows (SVC & Right Lung) */}
      <instancedMesh
        ref={secArrowMeshRef}
        args={[undefined, undefined, SECONDARY_ARROW_COUNT]}
        frustumCulled={false}
      >
        <coneGeometry args={[0.056, 0.14, 10]} />
        <meshStandardMaterial
          emissive="#ffffff"
          emissiveIntensity={0.22}
          roughness={0.3}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Active Stage Lead Tracer Beacon */}
      <mesh ref={leadTracerRef}>
        <sphereGeometry args={[0.088, 16, 16]} />
        <meshBasicMaterial toneMapped={false} />
      </mesh>
      <mesh ref={leadRingRef}>
        <ringGeometry args={[0.12, 0.155, 24]} />
        <meshBasicMaterial
          side={THREE.DoubleSide}
          transparent
          opacity={0.85}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
