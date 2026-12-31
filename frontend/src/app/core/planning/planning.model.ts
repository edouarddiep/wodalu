export type BookingStatus = 'BOOKED' | 'WAITLISTED' | 'CANCELLED';

export interface Attendee {
  userId: number;
  displayName: string;
  avatarUrl: string | null;
}

export interface Slot {
  id: number;
  date: string;
  startTime: string;
  durationMinutes: number;
  capacity: number;
  title: string;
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
  coachName: string | null;
  active: boolean;
}

export interface SaveClassTemplateRequest {
  dayOfWeek: number;
  startTime: string;
  durationMinutes: number;
  capacity: number;
  title: string;
  coachName: string | null;
  active: boolean;
}

export interface CreateSlotRequest {
  date: string;
  startTime: string;
  durationMinutes: number;
  capacity: number;
  title: string;
  coachName: string | null;
}

export interface UpdateSlotRequest {
  durationMinutes: number;
  capacity: number;
  title: string;
  coachName: string | null;
}
