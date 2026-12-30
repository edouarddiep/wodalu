import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Benchmark, Complex, Movement } from '../../core/catalogue/catalogue.model';
import { CatalogueService } from '../../core/catalogue/catalogue.service';
import { BlockFormat } from '../../core/program/program.model';
import { Level, SubstitutionRequest } from '../../core/score/score.model';
import { ScoreService } from '../../core/score/score.service';

type QuickAddMode = 'movement' | 'complex' | 'benchmark' | 'custom' | null;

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
  protected readonly capped = signal(false);
  protected readonly rounds = signal<number | null>(null);
  protected readonly note = signal('');
  protected readonly substitutions = signal<SubstitutionRequest[]>([]);

  protected readonly customTitle = signal('');
  protected readonly customFormat = signal<BlockFormat>('FOR_TIME');

  protected readonly saving = signal(false);
  protected readonly message = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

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
    this.substitutions.update((current) => [...current, { movementId: 0, loadKg: null, note: null }]);
  }

  protected removeSubstitution(index: number): void {
    this.substitutions.update((current) => current.filter((_, i) => i !== index));
  }

  protected updateSubstitution(index: number, patch: Partial<SubstitutionRequest>): void {
    this.substitutions.update((current) => current.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  protected save(): void {
    this.saving.set(true);
    this.message.set(null);
    this.errorMessage.set(null);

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
          benchmark?.scoreType === 'FOR_TIME' && !this.capped()
            ? this.hours() * 3600 + this.minutes() * 60 + this.seconds()
            : null,
        capped: benchmark?.scoreType === 'FOR_TIME' ? this.capped() : false,
        rounds: benchmark?.scoreType === 'AMRAP' ? this.rounds() : null,
        reps:
          benchmark?.scoreType === 'AMRAP' ||
          benchmark?.scoreType === 'REPS' ||
          benchmark?.scoreType === 'CALORIES' ||
          (benchmark?.scoreType === 'FOR_TIME' && this.capped())
            ? this.reps()
            : null,
        loadKg: benchmark?.scoreType === 'LOAD' ? this.loadKg() : null,
        note: this.note() || null,
        substitutions: this.level() === 'SCALED' ? this.substitutions().filter((s) => s.movementId) : [],
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.message.set('Score enregistré.');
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
        timeSeconds: format === 'FOR_TIME' && !this.capped() ? this.hours() * 3600 + this.minutes() * 60 + this.seconds() : null,
        capped: format === 'FOR_TIME' ? this.capped() : false,
        rounds: format === 'AMRAP' ? this.rounds() : null,
        reps: format === 'AMRAP' || format === 'EMOM' || format === 'TABATA' || (format === 'FOR_TIME' && this.capped())
          ? this.reps()
          : null,
        note: this.note() || null,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.message.set('WOD enregistré.');
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.errorMessage.set(toErrorMessage(error));
        },
      });
  }

  protected close(): void {
    this.router.navigate(['/planning']);
  }
}

function toErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.error?.detail) {
    return error.error.detail;
  }
  return 'Impossible d\'enregistrer';
}
