import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Attendee, BookingStatus, ClassType } from '../../../core/planning/planning.model';
import { CLASS_TYPE_LABELS } from '../../../core/planning/class-type.util';
import { addMinutes, dayName, dayNumber, monthAbbreviation } from '../../../core/common/date-format.util';
import { initialsOf } from '../../../core/common/initials.util';

export interface SlotCardData {
  slotId: number;
  date: string;
  startTime: string;
  durationMinutes: number;
  title: string;
  type: ClassType;
  attendees: Attendee[];
  myStatus: BookingStatus | null;
  cancelled: boolean;
}

@Component({
  selector: 'app-slot-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './slot-card.component.html',
  styleUrl: './slot-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SlotCardComponent {
  readonly slot = input.required<SlotCardData>();

  protected readonly classTypeLabels = CLASS_TYPE_LABELS;
  protected readonly dayNumber = dayNumber;
  protected readonly monthAbbreviation = monthAbbreviation;
  protected readonly initialsOf = initialsOf;

  protected timeRange(): string {
    const slot = this.slot();
    return `${slot.startTime.slice(0, 5)}–${addMinutes(slot.startTime.slice(0, 5), slot.durationMinutes)}`;
  }

  protected dayLabel(): string {
    const name = dayName(this.slot().date);
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  protected statusLabel(): string | null {
    const status = this.slot().myStatus;
    if (status === 'BOOKED') {
      return 'Confirmé';
    }
    if (status === 'WAITLISTED') {
      return 'Liste d’attente';
    }
    return null;
  }
}
