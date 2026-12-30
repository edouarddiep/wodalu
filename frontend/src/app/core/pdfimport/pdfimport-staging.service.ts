import { Injectable, signal } from '@angular/core';
import { ProgramDay } from '../program/program.model';

@Injectable({ providedIn: 'root' })
export class PdfImportStagingService {
  private readonly staged = signal<ProgramDay | null>(null);

  stage(day: ProgramDay): void {
    this.staged.set(day);
  }

  consume(date: string): ProgramDay | null {
    const current = this.staged();
    if (current && current.date === date) {
      this.staged.set(null);
      return current;
    }
    return null;
  }
}
