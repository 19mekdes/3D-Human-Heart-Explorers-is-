export type HeartPartId =
  | 'right-atrium'
  | 'left-atrium'
  | 'right-ventricle'
  | 'left-ventricle'
  | 'aorta'
  | 'pulmonary-artery'
  | 'pulmonary-veins'
  | 'vena-cava'
  | 'heart-valves';

export type ValveId = 'tricuspid' | 'pulmonary' | 'mitral' | 'aortic';

export type BloodOxygenState = 'deoxygenated' | 'oxygenated' | 'gas-exchange';

export type ViewMode = 'external' | 'internal';

export interface HeartPartInfo {
  id: HeartPartId;
  name: string;
  subtitle: string;
  oxygenState: BloodOxygenState;
  description: string;
  functionText: string;
  keyFacts: string[];
  labelPosition: [number, number, number];
}

export interface CirculationStage {
  step: number;
  title: string;
  shortLabel: string;
  oxygenState: BloodOxygenState;
  relatedPart: HeartPartId | null;
  relatedValve?: ValveId;
  explanation: string;
  /** Normalized progress range [start, end] along the full 0..1 circulation cycle */
  progressRange: [number, number];
  /** 3D focal position for camera/marker reference */
  anchor: [number, number, number];
}
