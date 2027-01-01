import { ClassType } from './planning.model';

export const CLASS_TYPES: ClassType[] = [
  'CROSSFIT_WOD',
  'OPEN_GYM',
  'WEIGHTLIFTING',
  'GYMNASTICS',
  'HYROX',
  'PERSONAL_TRAINING',
];

export const CLASS_TYPE_LABELS: Record<ClassType, string> = {
  CROSSFIT_WOD: 'CrossFit WOD',
  OPEN_GYM: 'Open Gym',
  WEIGHTLIFTING: 'Haltérophilie',
  GYMNASTICS: 'Gymnastique',
  HYROX: 'Hyrox',
  PERSONAL_TRAINING: 'Personal Training',
};
