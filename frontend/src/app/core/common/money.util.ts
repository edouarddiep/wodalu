export function formatChf(centimes: number): string {
  return `${(centimes / 100).toFixed(2)} CHF`;
}
