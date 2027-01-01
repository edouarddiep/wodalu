import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ImportDraftDay, ProgramImport, PublishImportResult } from '../../../core/pdfimport/program-import.model';
import { ProgramImportService } from '../../../core/pdfimport/program-import.service';
import { PdfImportStagingService } from '../../../core/pdfimport/pdfimport-staging.service';
import { ImportedBlock, ImportedDay, PdfImportPreview } from '../../../core/pdfimport/pdfimport.model';
import { PdfImportService } from '../../../core/pdfimport/pdfimport.service';
import { formatDisplayDate } from '../../../core/common/date-format.util';
import { SaveBlockRequest } from '../../../core/program/save-program-day-request.model';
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
  private readonly programImportService = inject(ProgramImportService);
  private readonly stagingService = inject(PdfImportStagingService);
  private readonly router = inject(Router);

  protected readonly enabled = signal(true);
  protected readonly uploading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly message = signal<string | null>(null);
  protected readonly preview = signal<PdfImportPreview | null>(null);
  protected readonly dayDates = signal<string[]>([]);
  protected readonly formatDisplayDate = formatDisplayDate;

  protected readonly draft = signal<ProgramImport | null>(null);
  protected readonly savingDraft = signal(false);
  protected readonly publishResult = signal<PublishImportResult | null>(null);

  ngOnInit(): void {
    this.pdfImportService.status().subscribe({
      next: (status) => this.enabled.set(status.enabled),
      error: () => this.enabled.set(false),
    });
    this.programImportService.currentDraft().subscribe({
      next: (draft) => this.draft.set(draft),
      error: () => this.draft.set(null),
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
    this.message.set(null);
    this.preview.set(null);
    this.publishResult.set(null);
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
    this.router.navigate(['/staff/wod'], { queryParams: { date } });
  }

  protected saveDraft(): void {
    const preview = this.preview();
    if (!preview) {
      return;
    }
    const days: ImportDraftDay[] = preview.days.map((day, index) => toImportDraftDay(this.dayDates()[index], day));
    this.savingDraft.set(true);
    this.errorMessage.set(null);
    this.programImportService.create(days).subscribe({
      next: (draft) => {
        this.savingDraft.set(false);
        this.draft.set(draft);
        this.message.set('Import enregistré en brouillon ; aucune programmation publiée n\'a été modifiée.');
      },
      error: (error: unknown) => {
        this.savingDraft.set(false);
        this.errorMessage.set(toErrorMessage(error));
      },
    });
  }

  protected resumeDraft(): void {
    const draft = this.draft();
    if (!draft) {
      return;
    }
    this.preview.set({ days: draft.days.map(fromImportDraftDay) });
    this.dayDates.set(draft.days.map((day) => day.date));
    this.message.set('Brouillon repris.');
  }

  protected publish(confirmReplace: boolean): void {
    const draft = this.draft();
    if (!draft) {
      return;
    }
    this.errorMessage.set(null);
    this.programImportService.publish(draft.id, confirmReplace).subscribe({
      next: (result) => {
        this.publishResult.set(result);
        if (result.published) {
          this.message.set('Semaine publiée.');
          this.draft.set(null);
          this.preview.set(null);
        }
      },
      error: (error: unknown) => this.errorMessage.set(toErrorMessage(error)),
    });
  }

  protected cancelDraft(): void {
    const draft = this.draft();
    if (!draft) {
      return;
    }
    this.programImportService.cancel(draft.id).subscribe({
      next: () => {
        this.draft.set(null);
        this.publishResult.set(null);
        this.message.set('Brouillon abandonné.');
      },
      error: (error: unknown) => this.errorMessage.set(toErrorMessage(error)),
    });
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
    type: block.type ?? 'WOD_METCON',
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
      rxLoadA: item.rxLoadA,
      rxLoadB: item.rxLoadB,
      prescribedSets: item.prescribedSets,
    })),
  };
}

function toImportDraftDay(date: string, day: ImportedDay): ImportDraftDay {
  return {
    date,
    coachNote: null,
    blocks: day.blocks.map((block): SaveBlockRequest => ({
      type: block.type ?? 'WOD_METCON',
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
      items: block.items.map((item) => ({
        movementId: item.movementId,
        complexId: null,
        reps: item.reps,
        note: item.movementId ? null : `Mouvement non reconnu : "${item.movementNameRaw ?? ''}"`,
        rxLoadA: item.rxLoadA,
        rxLoadB: item.rxLoadB,
        prescribedSets: item.prescribedSets,
      })),
    })),
  };
}

function fromImportDraftDay(day: ImportDraftDay): ImportedDay {
  return {
    date: day.date,
    blocks: day.blocks.map((block) => ({
      type: block.type,
      title: block.title,
      description: block.description,
      format: block.format,
      scoreType: block.scoreType,
      timeCapSeconds: block.timeCapSeconds,
      benchmarkId: block.benchmarkId,
      benchmarkName: null,
      items: block.items.map((item) => ({
        movementId: item.movementId,
        movementName: null,
        movementNameRaw: null,
        reps: item.reps,
        rxLoadA: item.rxLoadA,
        rxLoadB: item.rxLoadB,
        prescribedSets: item.prescribedSets,
      })),
      sourceText: null,
      page: null,
      ambiguities: [],
    })),
  };
}

function toErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.error?.detail) {
    return error.error.detail;
  }
  return "Impossible d'analyser ce document";
}
