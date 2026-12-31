import { Movement, MovementCategory } from './catalogue.model';

export function movementCategoryOf(movements: Movement[], movementId: number | null): MovementCategory | null {
  if (movementId == null) {
    return null;
  }
  return movements.find((m) => m.id === movementId)?.category ?? null;
}
