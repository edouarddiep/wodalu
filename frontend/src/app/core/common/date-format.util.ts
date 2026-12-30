export function formatDisplayDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${day}.${month}.${year}`;
}

const MONTH_ABBREVIATIONS = [
  'janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin',
  'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.',
];

const DAY_NAMES = [
  'dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi',
];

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
