import * as THREE from 'three';

export interface CardiacCycleState {
  phase: number; // 0..1
  atrialContraction: number; // 0..1
  ventricularContraction: number; // 0..1
  vesselPulse: number; // 0..1
  avValveOpen: number; // 0..1 (Tricuspid & Mitral)
  semilunarValveOpen: number; // 0..1 (Pulmonary & Aortic)
  phaseName: 'Atrial Systole' | 'Ventricular Systole' | 'Cardiac Diastole';
}

function smoothPulse(x: number, start: number, peak: number, end: number): number {
  if (x <= start || x >= end) return 0;
  if (x < peak) {
    const t = (x - start) / (peak - start);
    return Math.sin((t * Math.PI) / 2);
  }
  const t = (x - peak) / (end - peak);
  return Math.cos((t * Math.PI) / 2);
}

/**
 * Computes physiologically accurate cardiac cycle mechanics for phase in [0, 1).
 * 0.00 - 0.16: Atrial systole (active filling)
 * 0.16 - 0.46: Ventricular systole (ejection through pulmonary & aortic valves)
 * 0.46 - 1.00: Ventricular & atrial diastole (relaxation & passive filling)
 */
export function computeCardiacCycle(rawPhase: number): CardiacCycleState {
  const phase = ((rawPhase % 1) + 1) % 1;

  const atrialContraction = smoothPulse(phase, 0.0, 0.08, 0.18);
  const ventricularContraction = smoothPulse(phase, 0.16, 0.29, 0.47);
  const vesselPulse = smoothPulse(phase, 0.21, 0.34, 0.56);

  // AV valves (Tricuspid & Mitral) open during diastole and atrial systole, snap shut during ventricular systole
  let avValveOpen = 0;
  if (phase < 0.16) {
    avValveOpen = 0.85 + 0.15 * atrialContraction;
  } else if (phase < 0.46) {
    // Rapid closure at onset of ventricular systole
    avValveOpen = Math.max(0, 1 - (phase - 0.16) / 0.05) * 0.5;
  } else {
    // Passive ventricular filling in diastole
    avValveOpen = Math.min(1, (phase - 0.46) / 0.14) * 0.78;
  }

  // Semilunar valves (Pulmonary & Aortic) open strictly during ventricular ejection
  const semilunarValveOpen = smoothPulse(phase, 0.19, 0.28, 0.45);

  let phaseName: CardiacCycleState['phaseName'] = 'Cardiac Diastole';
  if (phase < 0.16) {
    phaseName = 'Atrial Systole';
  } else if (phase < 0.46) {
    phaseName = 'Ventricular Systole';
  }

  return {
    phase,
    atrialContraction,
    ventricularContraction,
    vesselPulse,
    avValveOpen,
    semilunarValveOpen,
    phaseName,
  };
}

/**
 * Primary closed-loop anatomical pathway passing sequentially through all 15 circulation stages.
 */
export const PRIMARY_CIRCULATION_POINTS: THREE.Vector3[] = [
  // Stage 1: Body (Systemic Capillaries)
  new THREE.Vector3(0.0, -2.35, -0.25),
  new THREE.Vector3(-0.65, -2.15, -0.35),
  // Stage 2: Inferior Vena Cava ascending to Right Atrium
  new THREE.Vector3(-0.92, -1.25, -0.32),
  new THREE.Vector3(-0.88, -0.25, -0.16),
  // Stage 3: Right Atrium
  new THREE.Vector3(-0.85, 0.48, 0.14),
  // Stage 4: Tricuspid Valve
  new THREE.Vector3(-0.62, -0.02, 0.24),
  // Stage 5: Right Ventricle
  new THREE.Vector3(-0.38, -0.68, 0.36),
  new THREE.Vector3(-0.28, -0.22, 0.40),
  // Stage 6: Pulmonary Valve
  new THREE.Vector3(-0.20, 0.36, 0.40),
  // Stage 7: Pulmonary Artery (trunk -> left pulmonary branch)
  new THREE.Vector3(-0.04, 1.05, 0.18),
  new THREE.Vector3(0.55, 1.18, -0.08),
  new THREE.Vector3(1.45, 1.08, -0.26),
  // Stage 8: Lungs (Left Lung capillary bed)
  new THREE.Vector3(2.22, 0.86, -0.34),
  // Stage 9: Pulmonary Veins
  new THREE.Vector3(1.52, 0.66, -0.24),
  // Stage 10: Left Atrium
  new THREE.Vector3(0.76, 0.54, -0.14),
  // Stage 11: Mitral Valve
  new THREE.Vector3(0.60, 0.04, -0.02),
  // Stage 12: Left Ventricle
  new THREE.Vector3(0.46, -0.78, 0.14),
  new THREE.Vector3(0.24, -0.32, 0.10),
  // Stage 13: Aortic Valve
  new THREE.Vector3(0.12, 0.25, 0.08),
  // Stage 14: Aorta (ascending -> arch -> descending)
  new THREE.Vector3(0.06, 1.15, 0.14),
  new THREE.Vector3(0.22, 1.72, -0.10),
  new THREE.Vector3(0.24, 1.15, -0.58),
  new THREE.Vector3(0.16, -0.35, -0.66),
  new THREE.Vector3(0.08, -1.65, -0.50),
  // Stage 15: Back to Body
  new THREE.Vector3(0.04, -2.22, -0.35),
];

export const PRIMARY_CIRCULATION_CURVE = new THREE.CatmullRomCurve3(
  PRIMARY_CIRCULATION_POINTS,
  true,
  'catmullrom',
  0.45
);

/**
 * Secondary parallel branches so Superior Vena Cava and the Right Lung loop
 * also show continuous animated blood flow.
 */
export const SVC_RETURN_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0.22, 2.35, -0.05),
    new THREE.Vector3(-0.48, 2.15, -0.04),
    new THREE.Vector3(-0.92, 1.75, 0.02),
    new THREE.Vector3(-0.88, 1.05, 0.08),
    new THREE.Vector3(-0.85, 0.48, 0.14),
  ],
  false
);

export const RIGHT_LUNG_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(-0.04, 1.05, 0.18),
    new THREE.Vector3(-0.68, 1.15, -0.16),
    new THREE.Vector3(-1.45, 1.05, -0.34),
    new THREE.Vector3(-2.22, 0.86, -0.40),
    new THREE.Vector3(-1.42, 0.62, -0.34),
    new THREE.Vector3(-0.22, 0.56, -0.32),
    new THREE.Vector3(0.76, 0.54, -0.14),
  ],
  false
);

const BLUE_BLOOD = new THREE.Color('#3b82f6');
const CYAN_EXCHANGE = new THREE.Color('#a855f7');
const RED_BLOOD = new THREE.Color('#ef4444');

/**
 * Returns blood color along the primary loop t in [0, 1):
 * 0.00 - 0.475: Blue (oxygen-poor)
 * 0.475 - 0.555: Smooth oxygenation transition at the Lungs
 * 0.555 - 0.965: Red (oxygen-rich)
 * 0.965 - 1.000: Smooth capillary deoxygenation transition at the Body
 */
export function getBloodColorAtProgress(t: number, target = new THREE.Color()): THREE.Color {
  const p = ((t % 1) + 1) % 1;
  if (p < 0.475) {
    return target.copy(BLUE_BLOOD);
  }
  if (p < 0.555) {
    const k = (p - 0.475) / 0.08;
    if (k < 0.5) {
      return target.copy(BLUE_BLOOD).lerp(CYAN_EXCHANGE, k * 2);
    }
    return target.copy(CYAN_EXCHANGE).lerp(RED_BLOOD, (k - 0.5) * 2);
  }
  if (p < 0.965) {
    return target.copy(RED_BLOOD);
  }
  const k = (p - 0.965) / 0.035;
  return target.copy(RED_BLOOD).lerp(BLUE_BLOOD, k);
}
