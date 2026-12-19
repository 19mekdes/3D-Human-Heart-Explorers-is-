# 3D Human Heart Explorer

An interactive 3D educational simulation demonstrating human heart anatomy, cardiac cycle mechanics, and the complete 15-stage blood circulation pathway.

> **Educational Simulation Notice:** This application is an interactive educational simulation designed to illustrate cardiovascular anatomy and blood flow pathways.

---

## Tech Stack

- **React 18** + **TypeScript**
- **Vite**
- **Three.js**, **React Three Fiber**, and **@react-three/drei**
- **Tailwind CSS** + **Lucide Icons**

---

## Getting Started

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

---

## Implemented Features

1. **Interactive 3D Heart (`OrbitControls`)**
   - Full 360° rotation, zoom in/out, mouse drag & pan, and one-click **Reset Camera**.
   - Continuous physiological heartbeat animation (**Atrial Systole → Ventricular Systole → Cardiac Diastole**) with synchronized opening/closing of all four heart valves.
2. **Complete 15-Stage Blood Circulation Pathway**
   - Animated particles and directional 3D flow arrows following the exact sequence:
     1. Body → 2. Superior and inferior vena cava → 3. Right atrium → 4. Tricuspid valve → 5. Right ventricle → 6. Pulmonary valve → 7. Pulmonary artery → 8. Lungs → 9. Pulmonary veins → 10. Left atrium → 11. Mitral valve → 12. Left ventricle → 13. Aortic valve → 14. Aorta → 15. Body.
   - **Blue** particles/arrows indicate oxygen-poor blood; **Red** indicates oxygen-rich blood (with oxygenation transition at the Lungs).
3. **Interactive Structure Selection**
   - Click any structure on the 3D model (or via quick-select) to highlight it and inspect its description and function:
     - Right atrium, Left atrium, Right ventricle, Left ventricle, Aorta, Pulmonary artery, Pulmonary veins, Superior & Inferior vena cava, and Heart valves.
4. **External & Internal Viewing Modes**
   - **External View**: Full myocardial walls and epicardial coronary vessels.
   - **Internal View**: Anterior cutaway exposing the 4 chamber cavities, muscular interventricular septum, animated valve leaflets, and internal blood flow.
5. **Playback & Simulation Controls**
   - Play / Pause, Restart (jumps to Stage 1), Slow Motion toggle, continuous Speed slider (`0.25x` – `2.5x`), Show/Hide 3D anatomical labels, and Reset Camera.

---

## Replacing the Temporary Procedural 3D Model with a Realistic GLB / GLTF Model

Currently, [HeartModel.tsx](src/components/heart/HeartModel.tsx) renders a sculpted procedural 3D anatomical heart so the app works reliably offline without external asset dependencies.

To replace it with a properly licensed anatomical GLB/GLTF human heart model (for example from Sketchfab CC-BY, NIH 3D Print Exchange, or BioDigital exports):

### 1. Add the GLB file to `public/models/`

Place your `.glb` file at:

```text
public/models/human-heart.glb
```

(If Draco-compressed, also place the Draco decoder or let Drei's default CDN/local decoder handle it.)

### 2. Inspect and Map Mesh / Node Names

Open your `.glb` in Blender or [gltf.report](https://gltf.report) and note the mesh/node names corresponding to the 9 selectable structures (`HeartPartId` in `src/types/heart.ts`):

- `right-atrium`
- `left-atrium`
- `right-ventricle`
- `left-ventricle`
- `aorta`
- `pulmonary-artery`
- `pulmonary-veins`
- `vena-cava`
- `heart-valves` (or individual valve meshes mapped to `'heart-valves'`)

Also check whether the GLB includes:
- Separate anterior cutaway meshes (for `viewMode === 'internal'`), or
- A built-in GLTF `AnimationClip` for the heartbeat (`useAnimations`).

### 3. Swap `HeartModel.tsx` to Load via `useGLTF`

Example replacement pattern inside `src/components/heart/HeartModel.tsx`:

```tsx
import { useEffect, useMemo } from 'react';
import { useGLTF, useAnimations } from '@react-three/drei';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HeartPartId, ViewMode } from '../../types/heart';
import { CardiacCycleState } from '../../utils/cardiacMath';

// Map your GLB's mesh names to HeartPartId values
const MESH_TO_PART: Record<string, HeartPartId> = {
  Right_Atrium: 'right-atrium',
  Left_Atrium: 'left-atrium',
  Right_Ventricle: 'right-ventricle',
  Left_Ventricle: 'left-ventricle',
  Aorta: 'aorta',
  Pulmonary_Artery: 'pulmonary-artery',
  Pulmonary_Veins: 'pulmonary-veins',
  Vena_Cava: 'vena-cava',
  Tricuspid_Valve: 'heart-valves',
  Mitral_Valve: 'heart-valves',
  Pulmonary_Valve: 'heart-valves',
  Aortic_Valve: 'heart-valves',
};

// Optional anterior cap mesh names hidden in Internal View
const ANTERIOR_CUTAWAY_MESHES = new Set([
  'Anterior_Heart_Wall',
  'Epicardium_Front',
]);

export function GlbHeartModel({
  cycleRef,
  selectedPart,
  hoveredPart,
  viewMode,
  onSelect,
  onHover,
}: {
  cycleRef: React.MutableRefObject<CardiacCycleState>;
  selectedPart: HeartPartId | null;
  hoveredPart: HeartPartId | null;
  viewMode: ViewMode;
  onSelect: (part: HeartPartId) => void;
  onHover: (part: HeartPartId | null) => void;
}) {
  const { scene, animations } = useGLTF('/models/human-heart.glb');
  const clonedScene = useMemo(() => scene.clone(true), [scene]);
  const { actions } = useAnimations(animations, clonedScene);

  // If the GLB has a baked heartbeat animation clip, sync it with cycleRef.current.phase
  useEffect(() => {
    const firstClip = Object.values(actions)[0];
    if (firstClip) {
      firstClip.play();
      firstClip.paused = true; // Scrub manually in useFrame
    }
  }, [actions]);

  useFrame(() => {
    const firstClip = Object.values(actions)[0];
    if (firstClip) {
      const duration = firstClip.getClip().duration;
      firstClip.time = cycleRef.current.phase * duration;
    }
  });

  // Apply Internal/External visibility & highlight emissive tint
  useEffect(() => {
    clonedScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      if (ANTERIOR_CUTAWAY_MESHES.has(obj.name)) {
        obj.visible = viewMode === 'external';
      }
      const partId = MESH_TO_PART[obj.name];
      if (partId && obj.material instanceof THREE.MeshStandardMaterial) {
        const isActive = selectedPart === partId || hoveredPart === partId;
        obj.material.emissive.set(isActive ? '#38bdf8' : '#000000');
        obj.material.emissiveIntensity =
          selectedPart === partId ? 0.45 : hoveredPart === partId ? 0.22 : 0;
      }
    });
  }, [clonedScene, viewMode, selectedPart, hoveredPart]);

  return (
    <primitive
      object={clonedScene}
      scale={1.0}
      position={[0, 0, 0]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        const partId = MESH_TO_PART[e.object.name];
        if (partId) onSelect(partId);
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        const partId = MESH_TO_PART[e.object.name];
        if (partId) {
          onHover(partId);
          document.body.style.cursor = 'pointer';
        }
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = 'auto';
      }}
    />
  );
}

useGLTF.preload('/models/human-heart.glb');
```

### 4. Align the Blood Flow Waypoints (If Needed)

If your GLB model uses a different coordinate scale or orientation, adjust `PRIMARY_CIRCULATION_POINTS`, `SVC_RETURN_CURVE`, and `RIGHT_LUNG_CURVE` in `src/utils/cardiacMath.ts` (and `labelPosition` in `src/data/heartData.ts`) to match the model's chamber and vessel openings.
