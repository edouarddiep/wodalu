export interface BoxSettings {
  name: string;
  timezone: string;
  bookingOpenDays: number;
  cancellationHours: number;
  accentColor: string;
  defaultCapacity: number;
  waitlistEnabled: boolean;
}

export interface BoxTheme {
  name: string;
  accentColor: string;
}
