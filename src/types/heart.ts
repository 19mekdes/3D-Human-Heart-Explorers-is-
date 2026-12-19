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
  progressRange: [number, number];

  anchor: [number, number, number];
}
