import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Benchmark, Complex, Movement, MovementCategory, ScoreType } from '../../core/catalogue/catalogue.model';
import { CatalogueService } from '../../core/catalogue/catalogue.service';
import { movementCategoryOf } from '../../core/catalogue/catalogue.util';
import { BlockFormat } from '../../core/program/program.model';
import { formatScoreValue } from '../../core/score/score-format.util';
import { composeScoreWatermark } from '../../core/score/score-watermark.util';
import { Level, ScoreDto, SubstitutionRequest } from '../../core/score/score.model';
import { ScoreService } from '../../core/score/score.service';

type QuickAddMode = 'movement' | 'complex' | 'benchmark' | 'custom' | null;
type TimingMode = 'TIMED' | 'NOT_TIMED' | 'CAPPED';

const CUSTOM_FORMATS: BlockFormat[] = ['FOR_TIME', 'AMRAP', 'EMOM', 'TABATA'];

@Component({
  selector: 'app-quick-add',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './quick-add.component.html',
  styleUrl: './quick-add.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickAddComponent {
  private readonly catalogueService = inject(CatalogueService);
  private readonly scoreService = inject(ScoreService);
  private readonly router = inject(Router);

  protected readonly mode = signal<QuickAddMode>(null);
  protected readonly movements = signal<Movement[]>([]);
  protected readonly complexes = signal<Complex[]>([]);
  protected readonly benchmarks = signal<Benchmark[]>([]);
  protected readonly customFormats = CUSTOM_FORMATS;

  protected readonly movementId = signal<number | null>(null);
  protected readonly complexId = signal<number | null>(null);
  protected readonly benchmarkId = signal<number | null>(null);
  protected readonly reps = signal(1);
  protected readonly loadKg = signal<number | null>(null);
  protected readonly performedOn = signal(new Date().toISOString().slice(0, 10));
  protected readonly level = signal<Level>('RX');
  protected readonly hours = signal(0);
  protected readonly minutes = signal(0);
  protected readonly seconds = signal(0);
  protected readonly timingMode = signal<TimingMode>('TIMED');
  protected readonly rounds = signal<number | null>(null);
  protected readonly note = signal('');
  protected readonly substitutions = signal<SubstitutionRequest[]>([]);

  protected readonly customTitle = signal('');
  protected readonly customFormat = signal<BlockFormat>('FOR_TIME');

  protected readonly saving = signal(false);
  protected readonly message = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly savedScore = signal<ScoreDto | null>(null);
  protected readonly photoSaving = signal(false);
  protected readonly photoSaved = signal(false);

  protected selectMode(mode: QuickAddMode): void {
    this.mode.set(mode);
    this.message.set(null);
    this.errorMessage.set(null);
    if (mode === 'movement' && this.movements().length === 0) {
      this.catalogueService.searchMovements('', 200).subscribe((page) => this.movements.set(page.content));
    }
    if (mode === 'complex' && this.complexes().length === 0) {
      this.catalogueService.listComplexes().subscribe((page) => this.complexes.set(page.content));
    }
    if ((mode === 'benchmark' || mode === 'custom') && this.movements().length === 0) {
      this.catalogueService.searchMovements('', 200).subscribe((page) => this.movements.set(page.content));
    }
    if (mode === 'benchmark' && this.benchmarks().length === 0) {
      this.catalogueService.listBenchmarks().subscribe((page) => this.benchmarks.set(page.content));
    }
  }

  protected selectedBenchmark(): Benchmark | undefined {
    return this.benchmarks().find((b) => b.id === this.benchmarkId());
  }

  protected addSubstitution(): void {
    this.substitutions.update((current) => [
      ...current,
      { blockItemId: null, movementId: 0, reps: null, distanceMeters: null, loadKg: null, note: null },
    ]);
  }

  protected removeSubstitution(index: number): void {
    this.substitutions.update((current) => current.filter((_, i) => i !== index));
  }

  protected updateSubstitution(index: number, patch: Partial<SubstitutionRequest>): void {
    this.substitutions.update((current) => current.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  protected movementCategory(movementId: number | null): MovementCategory | null {
    return movementCategoryOf(this.movements(), movementId);
  }

  protected save(): void {
    this.saving.set(true);
    this.message.set(null);
    this.errorMessage.set(null);
    this.savedScore.set(null);
    this.photoSaved.set(false);

    if (this.mode() === 'custom') {
      this.saveCustom();
      return;
    }

    if (this.mode() === 'benchmark' && this.benchmarkId()) {
      this.saveBenchmark();
      return;
    }

    if (!this.loadKg()) {
      this.saving.set(false);
      return;
    }

    const request$ =
      this.mode() === 'movement' && this.movementId()
        ? this.scoreService.addMovementPr(this.movementId()!, this.reps(), this.loadKg()!, this.performedOn())
        : this.mode() === 'complex' && this.complexId()
          ? this.scoreService.addComplexPr(this.complexId()!, this.loadKg()!, this.performedOn())
          : null;

    if (!request$) {
      this.saving.set(false);
      return;
    }

    request$.subscribe({
      next: (result) => {
        this.saving.set(false);
        this.message.set(result.personalRecord ? 'Imua ! Nouveau record enregistré.' : 'PR enregistré.');
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.errorMessage.set(toErrorMessage(error));
      },
    });
  }

  private saveBenchmark(): void {
    const benchmark = this.selectedBenchmark();
    this.scoreService
      .addBenchmarkScore(this.benchmarkId()!, {
        level: this.level(),
        performedOn: this.performedOn(),
        timeSeconds:
          benchmark?.scoreType === 'FOR_TIME' && this.timingMode() === 'TIMED'
            ? this.hours() * 3600 + this.minutes() * 60 + this.seconds()
            : null,
        capped: benchmark?.scoreType === 'FOR_TIME' && this.timingMode() === 'CAPPED',
        rounds: benchmark?.scoreType === 'AMRAP' ? this.rounds() : null,
        reps:
          benchmark?.scoreType === 'AMRAP' ||
          benchmark?.scoreType === 'REPS' ||
          benchmark?.scoreType === 'CALORIES' ||
          (benchmark?.scoreType === 'FOR_TIME' && this.timingMode() === 'CAPPED')
            ? this.reps()
            : null,
        loadKg: benchmark?.scoreType === 'LOAD' ? this.loadKg() : null,
        note: this.note() || null,
        substitutions: this.level() === 'SCALED' ? this.substitutions().filter((s) => s.movementId) : [],
      })
      .subscribe({
        next: (score) => {
          this.saving.set(false);
          this.message.set('Score enregistré.');
          this.savedScore.set(score);
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.errorMessage.set(toErrorMessage(error));
        },
      });
  }

  private saveCustom(): void {
    const format = this.customFormat();
    this.scoreService
      .addCustomScore({
        title: this.customTitle(),
        format,
        performedOn: this.performedOn(),
        timeSeconds:
          format === 'FOR_TIME' && this.timingMode() === 'TIMED'
            ? this.hours() * 3600 + this.minutes() * 60 + this.seconds()
            : null,
        capped: format === 'FOR_TIME' && this.timingMode() === 'CAPPED',
        rounds: format === 'AMRAP' ? this.rounds() : null,
        reps:
          format === 'AMRAP' || format === 'EMOM' || format === 'TABATA' ||
          (format === 'FOR_TIME' && this.timingMode() === 'CAPPED')
            ? this.reps()
            : null,
        note: this.note() || null,
      })
      .subscribe({
        next: (score) => {
          this.saving.set(false);
          this.message.set('WOD enregistré.');
          this.savedScore.set(score);
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.errorMessage.set(toErrorMessage(error));
        },
      });
  }

  protected scoreTitleAndValue(): { title: string; value: string } | null {
    const score = this.savedScore();
    if (!score) {
      return null;
    }
    if (score.benchmarkId) {
      const benchmark = this.selectedBenchmark();
      return benchmark ? { title: benchmark.name, value: formatScoreValue(score, benchmark.scoreType) } : null;
    }
    if (score.customTitle && score.customFormat) {
      return { title: score.customTitle, value: formatScoreValue(score, customScoreType(score.customFormat)) };
    }
    return null;
  }

  protected onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    const score = this.savedScore();
    const titleAndValue = this.scoreTitleAndValue();
    if (!file || !score || !titleAndValue) {
      return;
    }
    this.photoSaving.set(true);
    composeScoreWatermark(file, [titleAndValue.title, `${titleAndValue.value} · ${score.level}`])
      .then((blob) => firstValueFrom(this.scoreService.uploadScorePhoto(score.id, blob)))
      .then(() => {
        this.photoSaving.set(false);
        this.photoSaved.set(true);
      })
      .catch(() => {
        this.photoSaving.set(false);
        this.errorMessage.set("Impossible d'enregistrer la photo");
      })
      .finally(() => {
        input.value = '';
      });
  }

  protected close(): void {
    this.router.navigate(['/planning']);
  }
}

function customScoreType(format: BlockFormat): ScoreType {
  switch (format) {
    case 'FOR_TIME':
      return 'FOR_TIME';
    case 'AMRAP':
      return 'AMRAP';
    default:
      return 'REPS';
  }
}

function toErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.error?.detail) {
    return error.error.detail;
  }
  return 'Impossible d\'enregistrer';
}
