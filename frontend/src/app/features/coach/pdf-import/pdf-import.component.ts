import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { PdfImportStagingService } from '../../../core/pdfimport/pdfimport-staging.service';
import { ImportedBlock, ImportedDay, PdfImportPreview } from '../../../core/pdfimport/pdfimport.model';
import { PdfImportService } from '../../../core/pdfimport/pdfimport.service';
import { ProgramDay } from '../../../core/program/program.model';

@Component({
  selector: 'app-pdf-import',
  standalone: true,
  templateUrl: './pdf-import.component.html',
  styleUrl: './pdf-import.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PdfImportComponent implements OnInit {
  private readonly pdfImportService = inject(PdfImportService);
  private readonly stagingService = inject(PdfImportStagingService);
  private readonly router = inject(Router);

  protected readonly enabled = signal(true);
  protected readonly uploading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly preview = signal<PdfImportPreview | null>(null);
  protected readonly dayDates = signal<string[]>([]);

  ngOnInit(): void {
    this.pdfImportService.status().subscribe({
      next: (status) => this.enabled.set(status.enabled),
      error: () => this.enabled.set(false),
    });
  }

  protected onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    this.uploading.set(true);
    this.errorMessage.set(null);
    this.preview.set(null);
    this.pdfImportService.importFile(file).subscribe({
      next: (preview) => {
        this.uploading.set(false);
        this.preview.set(preview);
        this.dayDates.set(preview.days.map((day) => day.date ?? new Date().toISOString().slice(0, 10)));
      },
      error: (error: unknown) => {
        this.uploading.set(false);
        this.errorMessage.set(toErrorMessage(error));
      },
      complete: () => {
        input.value = '';
      },
    });
  }

  protected onDateChange(index: number, value: string): void {
    this.dayDates.update((dates) => dates.map((d, i) => (i === index ? value : d)));
  }

  protected sendToEditor(index: number): void {
    const preview = this.preview();
    if (!preview) {
      return;
    }
    const date = this.dayDates()[index];
    const day = toProgramDay(date, preview.days[index]);
    this.stagingService.stage(day);
    this.router.navigate(['/coach/day-editor'], { queryParams: { date } });
  }
}

function toProgramDay(date: string, day: ImportedDay): ProgramDay {
  return {
    id: null,
    date,
    status: null,
    coachNote: null,
    blocks: day.blocks.map((block, blockIndex) => toBlock(block, blockIndex)),
  };
}

function toBlock(block: ImportedBlock, position: number): ProgramDay['blocks'][number] {
  return {
    id: null,
    position,
    type: block.type ?? 'METCON',
    title: block.title,
    description: block.description,
    format: block.format ?? 'FOR_TIME',
    intervalSeconds: null,
    rounds: null,
    workSeconds: null,
    restSeconds: null,
    scoreType: block.scoreType ?? 'FOR_TIME',
    timeCapSeconds: block.timeCapSeconds,
    benchmarkId: block.benchmarkId,
    benchmarkName: block.benchmarkName,
    items: block.items.map((item, itemIndex) => ({
      id: null,
      position: itemIndex,
      movementId: item.movementId,
      movementName: item.movementName,
      complexId: null,
      complexName: null,
      reps: item.reps,
      note: item.movementId ? null : `Mouvement non reconnu : "${item.movementNameRaw ?? ''}"`,
      rxLoadM: item.rxLoadM,
      rxLoadF: item.rxLoadF,
      prescribedSets: item.prescribedSets,
    })),
  };
}

function toErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.error?.detail) {
    return error.error.detail;
  }
  return "Impossible d'analyser ce document";
}
