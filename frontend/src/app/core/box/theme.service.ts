import { Injectable, inject } from '@angular/core';
import { BoxService } from './box.service';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly boxService = inject(BoxService);

  applyBoxTheme(): void {
    this.boxService.getTheme().subscribe((theme) => {
      const root = document.documentElement;
      root.style.setProperty('--color-accent', theme.accentColor);
      root.style.setProperty('--color-accent-contrast', pickContrastColor(theme.accentColor));
    });
  }
}

function pickContrastColor(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#1a1a1a' : '#ffffff';
}
