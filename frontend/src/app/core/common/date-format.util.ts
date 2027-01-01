export function formatDisplayDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${day}.${month}.${year}`;
}

export function formatDisplayDateShortYear(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${day}.${month}.${year.slice(2)}`;
}

export function formatDisplayInstant(instant: string): string {
  return formatDisplayDate(instant.slice(0, 10));
}

export function formatTime(instant: string): string {
  return new Date(instant).toLocaleTimeString('fr-CH', { hour: '2-digit', minute: '2-digit' });
}

const MONTH_ABBREVIATIONS = [
  'janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin',
  'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.',
];

const DAY_NAMES = [
  'dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi',
];

const DAY_ABBREVIATIONS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

export function dayAbbreviation(iso: string): string {
  const day = new Date(`${iso}T00:00:00`).getDay();
  return DAY_ABBREVIATIONS[day];
}

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(iso: string, offset: number): string {
  const date = new Date(`${iso}T00:00:00`);
  date.setDate(date.getDate() + offset);
  return toIsoDate(date);
}

export function mondayOf(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  const isoDay = date.getDay() === 0 ? 7 : date.getDay();
  date.setDate(date.getDate() - (isoDay - 1));
  return toIsoDate(date);
}

export function dayNumber(iso: string): string {
  return iso.split('-')[2];
}

export function monthAbbreviation(iso: string): string {
  const month = Number(iso.split('-')[1]);
  return MONTH_ABBREVIATIONS[month - 1];
}

export function dayName(iso: string): string {
  const day = new Date(`${iso}T00:00:00`).getDay();
  return DAY_NAMES[day];
}

export function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + minutes;
  const normalized = ((total % 1440) + 1440) % 1440;
  const hh = Math.floor(normalized / 60)
    .toString()
    .padStart(2, '0');
  const mm = (normalized % 60).toString().padStart(2, '0');
  return `${hh}:${mm}`;
}
