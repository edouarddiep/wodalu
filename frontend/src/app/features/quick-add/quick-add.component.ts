import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { Benchmark, Movement, MovementCategory } from '../../core/catalogue/catalogue.model';
import { CatalogueService } from '../../core/catalogue/catalogue.service';
import { movementCategoryOf } from '../../core/catalogue/catalogue.util';
import { toIsoDate } from '../../core/common/date-format.util';
import { toErrorMessage } from '../../core/common/http-error.util';
import { BlockFormat } from '../../core/program/program.model';
import { Level, SubstitutionRequest } from '../../core/score/score.model';
import { ScoreService } from '../../core/score/score.service';
import { AutocompleteComponent } from '../../core/ui/autocomplete/autocomplete.component';
import { ToastService } from '../../core/ui/toast/toast.service';

type QuickAddMode = 'movement' | 'complex' | 'benchmark' | 'custom' | null;
type TimingMode = 'TIMED' | 'NOT_TIMED' | 'CAPPED';

const CUSTOM_FORMATS: BlockFormat[] = ['FOR_TIME', 'AMRAP', 'EMOM', 'TABATA'];

@Component({
  selector: 'app-quick-add',
  standalone: true,
  imports: [FormsModule, RouterLink, AutocompleteComponent],
  templateUrl: './quick-add.component.html',
  styleUrl: './quick-add.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickAddComponent {
  private readonly catalogueService = inject(CatalogueService);
  private readonly scoreService = inject(ScoreService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  protected readonly backTo = this.route.snapshot.queryParamMap.get('from') ?? '/profile';
  protected readonly backLabel = this.route.snapshot.queryParamMap.get('fromLabel') ?? 'Profil';

  protected readonly mode = signal<QuickAddMode>(null);
  protected readonly movements = signal<Movement[]>([]);
  protected readonly benchmarks = signal<Benchmark[]>([]);
  protected readonly customFormats = CUSTOM_FORMATS;

  protected readonly movementOptions = computed(() =>
    this.movements().map((m) => ({ id: m.id, label: m.name })),
  );
  protected readonly benchmarkOptions = computed(() =>
    this.benchmarks().map((b) => ({ id: b.id, label: b.name })),
  );

  protected readonly movementId = signal<number | null>(null);
  protected readonly complexMovementIds = signal<(number | null)[]>([null, null]);
  protected readonly benchmarkId = signal<number | null>(null);
  protected readonly reps = signal(1);
  protected readonly loadKg = signal<number | null>(null);
  protected readonly performedOn = signal(toIsoDate(new Date()));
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

  constructor() {
    const requestedMode = this.route.snapshot.queryParamMap.get('mode');
    if (requestedMode === 'movement' || requestedMode === 'complex' || requestedMode === 'benchmark' || requestedMode === 'custom') {
      this.selectMode(requestedMode);
    }
  }

  protected selectMode(mode: QuickAddMode): void {
    this.mode.set(mode);
    if (mode !== 'custom' && this.movements().length === 0) {
      this.catalogueService.searchMovements('', 200).subscribe((page) => this.movements.set(page.content));
    }
    if (mode === 'benchmark' && this.benchmarks().length === 0) {
      this.catalogueService.listBenchmarks().subscribe((page) => this.benchmarks.set(page.content));
    }
  }

  protected selectedBenchmark(): Benchmark | undefined {
    return this.benchmarks().find((b) => b.id === this.benchmarkId());
  }

  protected addComplexMovementSlot(): void {
    this.complexMovementIds.update((current) => [...current, null]);
  }

  protected removeComplexMovementSlot(index: number): void {
    this.complexMovementIds.update((current) => current.filter((_, i) => i !== index));
  }

  protected updateComplexMovementSlot(index: number, movementId: number | null): void {
    this.complexMovementIds.update((current) => current.map((id, i) => (i === index ? movementId : id)));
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

    if (this.mode() === 'custom') {
      this.saveCustom();
      return;
    }

    if (this.mode() === 'benchmark' && this.benchmarkId()) {
      this.saveBenchmark();
      return;
    }

    if (this.mode() === 'complex') {
      this.saveComplex();
      return;
    }

    if (!this.loadKg() || this.mode() !== 'movement' || !this.movementId()) {
      this.saving.set(false);
      return;
    }

    this.scoreService.addMovementPr(this.movementId()!, this.reps(), this.loadKg()!, this.performedOn()).subscribe({
      next: (result) => {
        this.saving.set(false);
        this.toastService.success(result.personalRecord ? 'Imua ! Nouveau record enregistré.' : 'PR enregistré.');
        this.router.navigate(['/scores']);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.toastService.error(toErrorMessage(error, "Impossible d'enregistrer"));
      },
    });
  }

  private saveComplex(): void {
    const movementIds = this.complexMovementIds().filter((id): id is number => id !== null);
    if (movementIds.length < 2 || !this.loadKg()) {
      this.saving.set(false);
      return;
    }
    this.catalogueService
      .findOrCreateComplex(movementIds)
      .pipe(
        switchMap((complex) => this.scoreService.addComplexPr(complex.id, this.loadKg()!, this.performedOn())),
      )
      .subscribe({
        next: (result) => {
          this.saving.set(false);
          this.toastService.success(result.personalRecord ? 'Imua ! Nouveau record enregistré.' : 'PR enregistré.');
          this.router.navigate(['/scores']);
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.toastService.error(toErrorMessage(error, "Impossible d'enregistrer"));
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
        next: () => {
          this.saving.set(false);
          this.toastService.success('Score enregistré.');
          this.router.navigate(['/scores']);
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.toastService.error(toErrorMessage(error, "Impossible d'enregistrer"));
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
        next: () => {
          this.saving.set(false);
          this.toastService.success('WOD enregistré.');
          this.router.navigate(['/scores']);
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.toastService.error(toErrorMessage(error, "Impossible d'enregistrer"));
        },
      });
  }
}
