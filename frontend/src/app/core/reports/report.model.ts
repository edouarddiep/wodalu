import { ClassType } from '../planning/planning.model';

export interface ClassReport {
  slotId: number;
  date: string;
  title: string;
  type: ClassType;
  startTime: string;
  coachName: string | null;
  bookedCount: number;
  capacity: number;
  free: number;
  occupancyPercent: number;
}

export interface WeeklyReport {
  plannedClasses: number;
  totalBooked: number;
  totalCapacity: number;
  occupancyPercent: number;
  fullClasses: number;
  classes: ClassReport[];
}
