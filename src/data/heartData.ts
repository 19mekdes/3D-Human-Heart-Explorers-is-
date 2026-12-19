import { CirculationStage, HeartPartId, HeartPartInfo } from '../types/heart';

export const HEART_PARTS: Record<HeartPartId, HeartPartInfo> = {
  'right-atrium': {
    id: 'right-atrium',
    name: 'Right Atrium',
    subtitle: 'Upper Right Receiving Chamber',
    oxygenState: 'deoxygenated',
    description:
      'The upper right chamber of the heart with thin muscular walls that receives oxygen-poor venous blood returning from the entire body.',
    functionText:
      'Collects deoxygenated blood from the superior and inferior vena cava and contracts gently to push it through the tricuspid valve into the right ventricle. Houses the sinoatrial (SA) node, the heart’s natural pacemaker.',
    keyFacts: [
      'Contains the SA node (pacemaker)',
      'Receives blood from SVC, IVC, and coronary sinus',
      'Contracts just before the ventricles (atrial systole)',
    ],
    labelPosition: [-1.25, 0.55, 0.35],
  },
  'left-atrium': {
    id: 'left-atrium',
    name: 'Left Atrium',
    subtitle: 'Upper Left Receiving Chamber',
    oxygenState: 'oxygenated',
    description:
      'The upper left chamber located posteriorly at the base of the heart, receiving freshly oxygenated blood from the lungs.',
    functionText:
      'Receives oxygen-rich blood from four pulmonary veins and contracts to deliver it smoothly through the mitral (bicuspid) valve into the left ventricle.',
    keyFacts: [
      'Receives blood from four pulmonary veins',
      'Feeds the high-pressure left ventricle',
      'Forms most of the heart’s posterior base',
    ],
    labelPosition: [1.18, 0.68, -0.05],
  },
  'right-ventricle': {
    id: 'right-ventricle',
    name: 'Right Ventricle',
    subtitle: 'Lower Right Pumping Chamber',
    oxygenState: 'deoxygenated',
    description:
      'The crescent-shaped lower right chamber forming most of the anterior surface of the heart, with moderately thick walls suited for low-pressure pulmonary circulation.',
    functionText:
      'Pumps oxygen-poor blood upward through the pulmonary valve into the pulmonary trunk and arteries to reach the lungs for oxygenation.',
    keyFacts: [
      'Pumps against low pulmonary resistance',
      'Separated from left ventricle by interventricular septum',
      'Ejects blood during ventricular systole',
    ],
    labelPosition: [-0.72, -0.78, 0.72],
  },
  'left-ventricle': {
    id: 'left-ventricle',
    name: 'Left Ventricle',
    subtitle: 'Lower Left Systemic Pump',
    oxygenState: 'oxygenated',
    description:
      'The thickest, most muscular chamber of the heart, forming the cardiac apex. Its myocardium is roughly three times thicker than the right ventricle.',
    functionText:
      'Generates high pressure to pump oxygen-rich blood through the aortic valve into the aorta, supplying oxygenated blood to the brain, organs, and body tissues.',
    keyFacts: [
      'Thickest myocardial wall (~10–15 mm)',
      'Generates ~120 mmHg systolic pressure',
      'Forms the pointed apex of the heart',
    ],
    labelPosition: [0.95, -0.88, 0.55],
  },
  aorta: {
    id: 'aorta',
    name: 'Aorta',
    subtitle: 'Main Systemic Artery',
    oxygenState: 'oxygenated',
    description:
      'The largest elastic artery in the human body, rising from the left ventricle, curving into the aortic arch, and descending through the chest and abdomen.',
    functionText:
      'Distributes oxygen-rich blood from the left ventricle to all systemic arteries, including the coronary arteries, head, arms, organs, and lower body.',
    keyFacts: [
      'Three major arch branches supply head & arms',
      'Elastic walls expand and recoil to smooth blood flow',
      'Coronary arteries branch from the aortic root',
    ],
    labelPosition: [0.35, 1.98, 0.25],
  },
  'pulmonary-artery': {
    id: 'pulmonary-artery',
    name: 'Pulmonary Artery',
    subtitle: 'Pulmonary Trunk & Branches',
    oxygenState: 'deoxygenated',
    description:
      'A large vessel emerging from the right ventricle that splits (bifurcates) into the left and right pulmonary arteries beneath the aortic arch.',
    functionText:
      'Carries oxygen-poor blood away from the right ventricle directly to the left and right lungs for carbon dioxide removal and oxygen uptake.',
    keyFacts: [
      'Only arteries carrying deoxygenated blood post-birth',
      'Splits into left and right pulmonary arteries',
      'Low-pressure circuit protecting delicate lung capillaries',
    ],
    labelPosition: [-0.35, 1.28, 0.62],
  },
  'pulmonary-veins': {
    id: 'pulmonary-veins',
    name: 'Pulmonary Veins',
    subtitle: 'Four Oxygenated Return Vessels',
    oxygenState: 'oxygenated',
    description:
      'Two left and two right veins returning from the capillary beds of the lungs into the posterior wall of the left atrium.',
    functionText:
      'Transport freshly oxygenated blood from the lungs back to the left atrium so it can enter the systemic circulation.',
    keyFacts: [
      'Only veins carrying oxygen-rich blood post-birth',
      'Four veins total (two per lung)',
      'Empty directly into the left atrium',
    ],
    labelPosition: [1.62, 0.72, -0.2],
  },
  'vena-cava': {
    id: 'vena-cava',
    name: 'Superior & Inferior Vena Cava',
    subtitle: 'Great Systemic Return Veins',
    oxygenState: 'deoxygenated',
    description:
      'The two largest veins in the body: the superior vena cava drains the head, neck, and arms, while the inferior vena cava drains the trunk and legs.',
    functionText:
      'Return oxygen-poor blood from all systemic tissues back into the right atrium to begin another cardiac and pulmonary cycle.',
    keyFacts: [
      'Superior VC enters the upper right atrium',
      'Inferior VC enters the lower-posterior right atrium',
      'Low-pressure venous return assisted by breathing & valves',
    ],
    labelPosition: [-1.42, 1.55, 0.05],
  },
  'heart-valves': {
    id: 'heart-valves',
    name: 'Heart Valves',
    subtitle: 'Tricuspid, Pulmonary, Mitral & Aortic',
    oxygenState: 'oxygenated',
    description:
      'Four fibrous, one-way anatomical valves (two atrioventricular: tricuspid & mitral; two semilunar: pulmonary & aortic) that open and close with pressure changes.',
    functionText:
      'Ensure strictly unidirectional blood flow through the heart chambers and prevent backward leakage (regurgitation) during contraction and relaxation.',
    keyFacts: [
      'Tricuspid (RA → RV) & Mitral (LA → LV) prevent backflow into atria',
      'Pulmonary (RV → PA) & Aortic (LV → Aorta) prevent backflow into ventricles',
      'Valve closure creates the classic “lub-dub” heart sounds',
    ],
    labelPosition: [0.02, 0.08, 0.58],
  },
};

export const CIRCULATION_STAGES: CirculationStage[] = [
  {
    step: 1,
    title: 'Body (Systemic Capillaries)',
    shortLabel: 'Body',
    oxygenState: 'deoxygenated',
    relatedPart: null,
    explanation:
      'Body tissues consume oxygen for cellular energy and release carbon dioxide, leaving blood oxygen-poor (deoxygenated) in the systemic veins.',
    progressRange: [0.0, 0.065],
    anchor: [0, -2.35, -0.25],
  },
  {
    step: 2,
    title: 'Superior & Inferior Vena Cava',
    shortLabel: 'Vena Cava',
    oxygenState: 'deoxygenated',
    relatedPart: 'vena-cava',
    explanation:
      'Oxygen-poor blood returns from the upper body via the superior vena cava and from the lower body via the inferior vena cava.',
    progressRange: [0.065, 0.145],
    anchor: [-0.92, 1.4, 0.0],
  },
  {
    step: 3,
    title: 'Right Atrium',
    shortLabel: 'Right Atrium',
    oxygenState: 'deoxygenated',
    relatedPart: 'right-atrium',
    explanation:
      'The right atrium fills with deoxygenated blood and contracts during atrial systole to push blood downward toward the right ventricle.',
    progressRange: [0.145, 0.215],
    anchor: [-0.85, 0.45, 0.15],
  },
  {
    step: 4,
    title: 'Tricuspid Valve',
    shortLabel: 'Tricuspid Valve',
    oxygenState: 'deoxygenated',
    relatedPart: 'heart-valves',
    relatedValve: 'tricuspid',
    explanation:
      'The three-leaflet tricuspid valve opens to let blood enter the right ventricle, then snaps shut during ventricular contraction to prevent backflow.',
    progressRange: [0.215, 0.265],
    anchor: [-0.62, -0.04, 0.24],
  },
  {
    step: 5,
    title: 'Right Ventricle',
    shortLabel: 'Right Ventricle',
    oxygenState: 'deoxygenated',
    relatedPart: 'right-ventricle',
    explanation:
      'The right ventricle contracts forcefully, squeezing oxygen-poor blood upward toward the pulmonary outflow tract.',
    progressRange: [0.265, 0.345],
    anchor: [-0.36, -0.58, 0.35],
  },
  {
    step: 6,
    title: 'Pulmonary Valve',
    shortLabel: 'Pulmonary Valve',
    oxygenState: 'deoxygenated',
    relatedPart: 'heart-valves',
    relatedValve: 'pulmonary',
    explanation:
      'Pressure from right ventricular contraction pushes open the semilunar pulmonary valve, allowing blood into the pulmonary trunk.',
    progressRange: [0.345, 0.395],
    anchor: [-0.2, 0.36, 0.4],
  },
  {
    step: 7,
    title: 'Pulmonary Artery',
    shortLabel: 'Pulmonary Artery',
    oxygenState: 'deoxygenated',
    relatedPart: 'pulmonary-artery',
    explanation:
      'The pulmonary trunk divides into left and right pulmonary arteries, carrying oxygen-poor blood out of the heart toward both lungs.',
    progressRange: [0.395, 0.475],
    anchor: [0.05, 1.15, 0.15],
  },
  {
    step: 8,
    title: 'Lungs (Gas Exchange)',
    shortLabel: 'Lungs',
    oxygenState: 'gas-exchange',
    relatedPart: null,
    explanation:
      'Inside tiny alveolar capillaries in the lungs, carbon dioxide is exhaled and fresh oxygen binds to red blood cells—turning blood oxygen-rich.',
    progressRange: [0.475, 0.56],
    anchor: [2.2, 0.85, -0.35],
  },
  {
    step: 9,
    title: 'Pulmonary Veins',
    shortLabel: 'Pulmonary Veins',
    oxygenState: 'oxygenated',
    relatedPart: 'pulmonary-veins',
    explanation:
      'Four pulmonary veins carry newly oxygenated, bright red blood from the lungs back toward the left side of the heart.',
    progressRange: [0.56, 0.635],
    anchor: [1.4, 0.65, -0.22],
  },
  {
    step: 10,
    title: 'Left Atrium',
    shortLabel: 'Left Atrium',
    oxygenState: 'oxygenated',
    relatedPart: 'left-atrium',
    explanation:
      'The left atrium collects oxygen-rich blood and contracts smoothly to guide it downward into the left ventricle.',
    progressRange: [0.635, 0.705],
    anchor: [0.76, 0.54, -0.14],
  },
  {
    step: 11,
    title: 'Mitral Valve',
    shortLabel: 'Mitral Valve',
    oxygenState: 'oxygenated',
    relatedPart: 'heart-valves',
    relatedValve: 'mitral',
    explanation:
      'The two-leaflet mitral (bicuspid) valve opens for filling, then closes tightly during systole to prevent high-pressure backflow into the left atrium.',
    progressRange: [0.705, 0.755],
    anchor: [0.6, 0.04, -0.02],
  },
  {
    step: 12,
    title: 'Left Ventricle',
    shortLabel: 'Left Ventricle',
    oxygenState: 'oxygenated',
    relatedPart: 'left-ventricle',
    explanation:
      'The thick muscular walls of the left ventricle contract powerfully to eject oxygen-rich blood into systemic circulation.',
    progressRange: [0.755, 0.835],
    anchor: [0.44, -0.62, 0.08],
  },
  {
    step: 13,
    title: 'Aortic Valve',
    shortLabel: 'Aortic Valve',
    oxygenState: 'oxygenated',
    relatedPart: 'heart-valves',
    relatedValve: 'aortic',
    explanation:
      'High ventricular pressure opens the three-cusp aortic valve, releasing blood into the aorta before snapping shut during relaxation.',
    progressRange: [0.835, 0.885],
    anchor: [0.12, 0.25, 0.08],
  },
  {
    step: 14,
    title: 'Aorta',
    shortLabel: 'Aorta',
    oxygenState: 'oxygenated',
    relatedPart: 'aorta',
    explanation:
      'Oxygen-rich blood surges upward through the aortic arch and downward along the descending aorta to branch out across the body.',
    progressRange: [0.885, 0.955],
    anchor: [0.22, 1.65, -0.08],
  },
  {
    step: 15,
    title: 'Body (Oxygen Delivery)',
    shortLabel: 'Body',
    oxygenState: 'oxygenated',
    relatedPart: null,
    explanation:
      'Oxygenated blood reaches systemic arterioles and capillaries throughout the body, delivering oxygen and nutrients before returning via the vena cava.',
    progressRange: [0.955, 1.0],
    anchor: [0, -2.35, -0.25],
  },
];

export const HEART_PART_LIST: HeartPartInfo[] = Object.values(HEART_PARTS);

export function getStageForProgress(progress: number): CirculationStage {
  const normalized = ((progress % 1) + 1) % 1;
  for (const stage of CIRCULATION_STAGES) {
    if (normalized >= stage.progressRange[0] && normalized < stage.progressRange[1]) {
      return stage;
    }
  }
  return CIRCULATION_STAGES[CIRCULATION_STAGES.length - 1];
}
