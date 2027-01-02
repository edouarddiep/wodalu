import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { switchMap } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { Benchmark, Movement, MovementCategory, ScoreType } from '../../core/catalogue/catalogue.model';
import { CatalogueService } from '../../core/catalogue/catalogue.service';
import { movementCategoryOf } from '../../core/catalogue/catalogue.util';
import { benchmarkIconKey } from '../../core/common/benchmark-icon.util';
import { formatDisplayDateShortYear, toIsoDate } from '../../core/common/date-format.util';
import { toErrorMessage } from '../../core/common/http-error.util';
import { movementIconKey } from '../../core/common/movement-icon.util';
import { BlockFormat } from '../../core/program/program.model';
import { PublicProfile } from '../../core/profile/public-profile.model';
import { PublicProfileService } from '../../core/profile/public-profile.service';
import { formatScoreValue } from '../../core/score/score-format.util';
import { Level, SubstitutionRequest } from '../../core/score/score.model';
import { ScoreService } from '../../core/score/score.service';
import { AutocompleteComponent } from '../../core/ui/autocomplete/autocomplete.component';
import { ToastService } from '../../core/ui/toast/toast.service';

type Section = 'movement' | 'complex' | 'benchmark' | 'custom' | null;
type TimingMode = 'TIMED' | 'NOT_TIMED' | 'CAPPED';

const CUSTOM_FORMATS: BlockFormat[] = ['FOR_TIME', 'AMRAP', 'EMOM', 'TABATA'];
const CARD_COLORS = ['card--rose', 'card--amber', 'card--mint', 'card--violet', 'card--sky'];

@Component({
  selector: 'app-score-history',
  standalone: true,
  imports: [FormsModule, AutocompleteComponent],
  templateUrl: './score-history.component.html',
  styleUrl: './score-history.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScoreHistoryComponent {
  private readonly authService = inject(AuthService);
  private readonly publicProfileService = inject(PublicProfileService);
  private readonly catalogueService = inject(CatalogueService);
  private readonly scoreService = inject(ScoreService);
  private readonly toastService = inject(ToastService);

  protected readonly loading = signal(true);
  protected readonly performance = signal<PublicProfile | null>(null);
  protected readonly formatScoreValue = formatScoreValue;
  protected readonly movementIconKey = movementIconKey;
  protected readonly benchmarkIconKey = benchmarkIconKey;
  protected readonly shortDate = formatDisplayDateShortYear;

  protected readonly openSection = signal<Section>(null);

  protected readonly movements = signal<Movement[]>([]);
  protected readonly benchmarks = signal<Benchmark[]>([]);
  protected readonly customFormatOptions = CUSTOM_FORMATS.map((f) => ({ id: f, label: f }));

  protected readonly movementOptions = computed(() => this.movements().map((m) => ({ id: m.id, label: m.name })));
  protected readonly benchmarkOptions = computed(() => this.benchmarks().map((b) => ({ id: b.id, label: b.name })));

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
    this.load();
  }

  private load(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.publicProfileService.get(user.id).subscribe((profile) => {
        this.loading.set(false);
        this.performance.set(profile);
      });
    }
  }

  protected cardColor(index: number): string {
    return CARD_COLORS[index % CARD_COLORS.length];
  }

  protected customFormatIconKey(format: BlockFormat | null): 'flame' | 'repeat' | 'weight' {
    if (format === 'FOR_TIME') {
      return 'flame';
    }
    if (format === 'AMRAP' || format === 'EMOM' || format === 'TABATA') {
      return 'repeat';
    }
    return 'weight';
  }

  protected customScoreType(format: BlockFormat | null): ScoreType {
    if (format === 'FOR_TIME') {
      return 'FOR_TIME';
    }
    if (format === 'AMRAP') {
      return 'AMRAP';
    }
    return 'REPS';
  }

  protected toggleSection(section: Exclude<Section, null>): void {
    if (this.openSection() === section) {
      this.openSection.set(null);
      return;
    }
    this.openSection.set(section);
    this.resetForm();
    if ((section === 'movement' || section === 'complex' || section === 'benchmark') && this.movements().length === 0) {
      this.catalogueService.searchMovements('', 200).subscribe((page) => this.movements.set(page.content));
    }
    if (section === 'benchmark' && this.benchmarks().length === 0) {
      this.catalogueService.listBenchmarks().subscribe((page) => this.benchmarks.set(page.content));
    }
  }

  private resetForm(): void {
    this.movementId.set(null);
    this.complexMovementIds.set([null, null]);
    this.benchmarkId.set(null);
    this.reps.set(1);
    this.loadKg.set(null);
    this.performedOn.set(toIsoDate(new Date()));
    this.level.set('RX');
    this.hours.set(0);
    this.minutes.set(0);
    this.seconds.set(0);
    this.timingMode.set('TIMED');
    this.rounds.set(null);
    this.note.set('');
    this.substitutions.set([]);
    this.customTitle.set('');
    this.customFormat.set('FOR_TIME');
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

  private onSaved(message: string): void {
    this.saving.set(false);
    this.toastService.success(message);
    this.openSection.set(null);
    this.load();
  }

  private onSaveError(error: unknown): void {
    this.saving.set(false);
    this.toastService.error(toErrorMessage(error, "Impossible d'enregistrer"));
  }

  protected saveMovement(): void {
    if (!this.movementId() || !this.loadKg()) {
      return;
    }
    this.saving.set(true);
    this.scoreService.addMovementPr(this.movementId()!, this.reps(), this.loadKg()!, this.performedOn()).subscribe({
      next: (result) => this.onSaved(result.personalRecord ? 'Imua ! Nouveau record enregistré.' : 'PR enregistré.'),
      error: (error: unknown) => this.onSaveError(error),
    });
  }

  protected saveComplex(): void {
    const movementIds = this.complexMovementIds().filter((id): id is number => id !== null);
    if (movementIds.length < 2 || !this.loadKg()) {
      return;
    }
    this.saving.set(true);
    this.catalogueService
      .findOrCreateComplex(movementIds)
      .pipe(switchMap((complex) => this.scoreService.addComplexPr(complex.id, this.loadKg()!, this.performedOn())))
      .subscribe({
        next: (result) => this.onSaved(result.personalRecord ? 'Imua ! Nouveau record enregistré.' : 'PR enregistré.'),
        error: (error: unknown) => this.onSaveError(error),
      });
  }

  protected saveBenchmark(): void {
    const benchmark = this.selectedBenchmark();
    if (!benchmark) {
      return;
    }
    this.saving.set(true);
    this.scoreService
      .addBenchmarkScore(benchmark.id, {
        level: this.level(),
        performedOn: this.performedOn(),
        timeSeconds:
          benchmark.scoreType === 'FOR_TIME' && this.timingMode() === 'TIMED'
            ? this.hours() * 3600 + this.minutes() * 60 + this.seconds()
            : null,
        capped: benchmark.scoreType === 'FOR_TIME' && this.timingMode() === 'CAPPED',
        rounds: benchmark.scoreType === 'AMRAP' ? this.rounds() : null,
        reps:
          benchmark.scoreType === 'AMRAP' ||
          benchmark.scoreType === 'REPS' ||
          benchmark.scoreType === 'CALORIES' ||
          (benchmark.scoreType === 'FOR_TIME' && this.timingMode() === 'CAPPED')
            ? this.reps()
            : null,
        loadKg: benchmark.scoreType === 'LOAD' ? this.loadKg() : null,
        note: this.note() || null,
        substitutions: this.level() === 'SCALED' ? this.substitutions().filter((s) => s.movementId) : [],
      })
      .subscribe({
        next: () => this.onSaved('Score enregistré.'),
        error: (error: unknown) => this.onSaveError(error),
      });
  }

  protected saveCustom(): void {
    const format = this.customFormat();
    if (!this.customTitle().trim()) {
      return;
    }
    this.saving.set(true);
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
        next: () => this.onSaved('WOD enregistré.'),
        error: (error: unknown) => this.onSaveError(error),
      });
  }
}
