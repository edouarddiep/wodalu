export function initialsOf(displayName: string): string {
  const parts = displayName.trim().split(/\s+/);
  const letters = parts.slice(0, 2).map((part) => part.charAt(0).toUpperCase());
  return letters.join('') || '?';
}
