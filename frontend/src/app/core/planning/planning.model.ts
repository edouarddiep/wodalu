export type BookingStatus = 'BOOKED' | 'WAITLISTED' | 'CANCELLED';
export type ClassType = 'CROSSFIT_WOD' | 'OPEN_GYM' | 'WEIGHTLIFTING' | 'GYMNASTICS' | 'HYROX' | 'PERSONAL_TRAINING';

export interface Attendee {
  bookingId: number;
  userId: number | null;
  displayName: string;
  avatarUrl: string | null;
  guest: boolean;
}

export interface Slot {
  id: number;
  date: string;
  startTime: string;
  durationMinutes: number;
  capacity: number;
  title: string;
  type: ClassType;
  coachName: string | null;
  cancelled: boolean;
  bookedCount: number;
  waitlistCount: number;
  myStatus: BookingStatus | null;
  myWaitlistRank: number | null;
  attendees: Attendee[];
}

export interface Booking {
  id: number;
  slotId: number;
  status: BookingStatus;
  waitlistRank: number | null;
}

export interface MyBooking {
  bookingId: number;
  slotId: number;
  date: string;
  startTime: string;
  durationMinutes: number;
  title: string;
  type: ClassType;
  capacity: number;
  status: BookingStatus;
  waitlistRank: number | null;
  attendees: Attendee[];
}

export interface ClassTemplate {
  id: number;
  dayOfWeek: number;
  startTime: string;
  durationMinutes: number;
  capacity: number;
  title: string;
  type: ClassType;
  coachName: string | null;
  active: boolean;
}

export interface SaveClassTemplateRequest {
  dayOfWeek: number;
  startTime: string;
  durationMinutes: number;
  capacity: number;
  title: string;
  type: ClassType;
  coachName: string | null;
  active: boolean;
}

export interface CreateSlotRequest {
  date: string;
  startTime: string;
  durationMinutes: number;
  capacity: number;
  title: string;
  type: ClassType;
  coachName: string | null;
}

export interface UpdateSlotRequest {
  durationMinutes: number;
  capacity: number;
  title: string;
  type: ClassType;
  coachName: string | null;
}
