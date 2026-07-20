export type ConditionRating = 'normal' | 'wear' | 'seized' | 'damaged' | 'cracked';

export interface ConditionOption {
  value: ConditionRating;
  label: string;
  severity: 'green' | 'amber' | 'red';
  description: string;
}

export const CONDITION_OPTIONS: ConditionOption[] = [
  {
    value: 'normal',
    label: 'Normal Wear',
    severity: 'green',
    description: 'Satisfactory condition with expected operational polishing only.',
  },
  {
    value: 'wear',
    label: 'Moderate/Heavy Wear',
    severity: 'amber',
    description: 'Uneven wear or minor thinning that does not yet threaten seal integrity.',
  },
  {
    value: 'seized',
    label: 'Seized',
    severity: 'red',
    description: 'Rings seized in the groove, preventing proper radial float and seal compliance.',
  },
  {
    value: 'damaged',
    label: 'Damaged / Dented',
    severity: 'red',
    description: 'Deformation, deep gouges, or erosion on the seal surfaces.',
  },
  {
    value: 'cracked',
    label: 'Cracked / Fractured',
    severity: 'red',
    description: 'Structural cracks, splits, or segmented breaks in the cup/ring.',
  },
];

export interface PackingCupFinding {
  cupId: string;
  cupName: string;
  serialNo: string;
  conditions: ConditionRating[]; // Support multiple selected conditions
  sealRingPhotos: string[]; // Minimum 2 photos
  surfacePhoto1: string; // Side A surface condition photo
  surfacePhoto2: string; // Side B surface condition photo
  notes: string;
}

export interface ReportMeta {
  inspectorName: string;
  date: string;
  cylinderNo: string;
  cylRemovalDate: string;
}

export interface InspectionReport {
  id: string;
  meta: ReportMeta;
  findings: PackingCupFinding[];
  createdAt: string;
}
