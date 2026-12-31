export type MovementIconKey = 'squat' | 'hinge' | 'clean' | 'snatch' | 'press' | 'default';

export function movementIconKey(movementName: string): MovementIconKey {
  const name = movementName.toLowerCase();
  if (name.includes('squat')) {
    return 'squat';
  }
  if (name.includes('deadlift') || name.includes('soulevé') || name.includes('souleve')) {
    return 'hinge';
  }
  if (name.includes('clean')) {
    return 'clean';
  }
  if (name.includes('snatch') || name.includes('arraché') || name.includes('arrache')) {
    return 'snatch';
  }
  if (name.includes('press') || name.includes('jerk') || name.includes('épaulé') || name.includes('epaule')) {
    return 'press';
  }
  return 'default';
}
