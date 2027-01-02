import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, firstValueFrom, of } from 'rxjs';
import { CatalogueService } from '../../../core/catalogue/catalogue.service';
import { Movement, MovementCategory } from '../../../core/catalogue/catalogue.model';
import { movementCategoryOf } from '../../../core/catalogue/catalogue.util';
import { toErrorMessage } from '../../../core/common/http-error.util';
import { Block } from '../../../core/program/program.model';
import { formatScoreValue } from '../../../core/score/score-format.util';
import { composeScoreWatermark } from '../../../core/score/score-watermark.util';
import { Level, ScoreDto, ScoreIntervalRequest, ScoreSetRequest, SubstitutionRequest } from '../../../core/score/score.model';
import { ScoreService } from '../../../core/score/score.service';
import { AutocompleteComponent } from '../../../core/ui/autocomplete/autocomplete.component';
import { ToastService } from '../../../core/ui/toast/toast.service';

interface SetEntry {
  blockItemId: number;
  setNumber: number;
  reps: number;
  loadKg: number | null;
  success: boolean;
}

interface ItemSubstitutionState {
  enabled: boolean;
  movementId: number | null;
  reps: number | null;
  distanceMeters: number | null;
  loadKg: number | null;
  note: string;
}

const EMPTY_SUBSTITUTION: ItemSubstitutionState = {
  enabled: false,
  movementId: null,
  reps: null,
  distanceMeters: null,
  loadKg: null,
  note: '',
};

type TimingMode = 'TIMED' | 'NOT_TIMED' | 'CAPPED';

@Component({
  selector: 'app-score-entry',
  standalone: true,
  imports: [FormsModule, AutocompleteComponent],
  templateUrl: './score-entry.component.html',
  styleUrl: './score-entry.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScoreEntryComponent implements OnInit {
  private readonly scoreService = inject(ScoreService);
  private readonly catalogueService = inject(CatalogueService);
  private readonly toastService = inject(ToastService);

  readonly block = input.required<Block>();
  readonly day = input.required<string>();

  protected readonly isEditing = signal(false);

  protected readonly level = signal<Level>('RX');
  protected readonly hours = signal(0);
  protected readonly minutes = signal(0);
  protected readonly seconds = signal(0);
  protected readonly timingMode = signal<TimingMode>('TIMED');
  protected readonly rounds = signal<number | null>(null);
  protected readonly reps = signal<number | null>(null);
  protected readonly loadKg = signal<number | null>(null);
  protected readonly note = signal('');
  protected readonly sets = signal<SetEntry[]>([]);
  protected readonly totalVolume = computed(() =>
    this.sets().reduce((sum, set) => sum + (set.reps || 0) * (set.loadKg || 0), 0),
  );
  protected readonly intervals = signal<number[]>([]);
  protected readonly intervalsTotal = computed(() => this.intervals().reduce((sum, value) => sum + (value || 0), 0));
  protected readonly movements = signal<Movement[]>([]);
  protected readonly movementOptions = computed(() => this.movements().map((m) => ({ id: m.id, label: m.name })));
  protected readonly itemSubstitutions = signal<Record<number, ItemSubstitutionState>>({});

  protected readonly saving = signal(false);

  protected readonly savedScore = signal<ScoreDto | null>(null);
  protected readonly photoSaving = signal(false);
  protected readonly photoSaved = signal(false);

  ngOnInit(): void {
    this.catalogueService.searchMovements('', 200).subscribe((page) => this.movements.set(page.content));
    const block = this.block();
    const setEntries: SetEntry[] = [];
    block.items.forEach((item) => {
      if (item.prescribedSets.length > 0) {
        item.prescribedSets.forEach((set) => {
          setEntries.push({
            blockItemId: item.id ?? 0,
            setNumber: set.setNumber,
            reps: set.reps,
            loadKg: null,
            success: true,
          });
        });
      }
    });
    this.sets.set(setEntries);

    if (block.scoreType === 'INTERVAL_REPS' || block.scoreType === 'INTERVAL_CAL') {
      this.intervals.set(new Array(block.rounds ?? 0).fill(0));
    }

    this.scoreService
      .myScoreForBlock(block.id ?? 0)
      .pipe(catchError(() => of(null)))
      .subscribe((score) => {
        if (score) {
          this.applyExistingScore(score);
        }
      });
  }

  private applyExistingScore(score: ScoreDto): void {
    this.isEditing.set(true);
    this.savedScore.set(score);
    this.level.set(score.level);
    this.note.set(score.note ?? '');

    const block = this.block();
    switch (block.scoreType) {
      case 'FOR_TIME':
        if (score.capped) {
          this.timingMode.set('CAPPED');
          this.reps.set(score.reps);
        } else if (score.timeSeconds != null) {
          this.timingMode.set('TIMED');
          this.hours.set(Math.floor(score.timeSeconds / 3600));
          this.minutes.set(Math.floor((score.timeSeconds % 3600) / 60));
          this.seconds.set(score.timeSeconds % 60);
        } else {
          this.timingMode.set('NOT_TIMED');
        }
        break;
      case 'AMRAP':
        this.rounds.set(score.rounds);
        this.reps.set(score.reps);
        break;
      case 'LOAD':
        this.loadKg.set(score.loadKg);
        if (score.sets.length > 0) {
          this.sets.update((current) =>
            current.map((set) => {
              const saved = score.sets.find(
                (s) => s.blockItemId === set.blockItemId && s.setNumber === set.setNumber,
              );
              return saved ? { ...set, reps: saved.reps, loadKg: saved.loadKg } : set;
            }),
          );
        }
        break;
      case 'REPS':
      case 'CALORIES':
      case 'COMPLETION':
        this.reps.set(score.reps);
        break;
      case 'INTERVAL_REPS':
      case 'INTERVAL_CAL': {
        const values = [...this.intervals()];
        score.intervals.forEach((interval) => {
          const idx = interval.roundNumber - 1;
          if (idx >= 0 && idx < values.length) {
            values[idx] = interval.value;
          }
        });
        this.intervals.set(values);
        break;
      }
    }

    if (score.substitutions.length > 0) {
      const map: Record<number, ItemSubstitutionState> = {};
      score.substitutions.forEach((sub) => {
        if (sub.blockItemId != null) {
          map[sub.blockItemId] = {
            enabled: true,
            movementId: sub.movementId,
            reps: sub.reps,
            distanceMeters: sub.distanceMeters,
            loadKg: sub.loadKg,
            note: sub.note ?? '',
          };
        }
      });
      this.itemSubstitutions.set(map);
    }
  }

  protected updateInterval(index: number, value: number): void {
    this.intervals.update((current) => current.map((v, i) => (i === index ? value : v)));
  }

  protected updateSetLoad(index: number, value: string): void {
    const parsed = value === '' ? null : Number(value);
    this.sets.update((current) =>
      current.map((set, i) => (i === index ? { ...set, loadKg: parsed } : set)),
    );
  }

  protected updateSetReps(index: number, value: number): void {
    this.sets.update((current) => current.map((set, i) => (i === index ? { ...set, reps: value } : set)));
  }

  protected substitutionState(blockItemId: number): ItemSubstitutionState {
    return this.itemSubstitutions()[blockItemId] ?? EMPTY_SUBSTITUTION;
  }

  protected toggleSubstitution(blockItemId: number, enabled: boolean): void {
    this.updateSubstitution(blockItemId, { enabled });
  }

  protected updateSubstitution(blockItemId: number, patch: Partial<ItemSubstitutionState>): void {
    this.itemSubstitutions.update((current) => ({
      ...current,
      [blockItemId]: { ...this.substitutionState(blockItemId), ...patch },
    }));
  }

  protected movementCategory(movementId: number | null): MovementCategory | null {
    return movementCategoryOf(this.movements(), movementId);
  }

  protected save(): void {
    const block = this.block();
    const singleItem = block.items.find((item) => item.prescribedSets.length === 0);
    const singleItemSets: ScoreSetRequest[] =
      singleItem && block.scoreType === 'LOAD'
        ? [
            {
              blockItemId: singleItem.id ?? 0,
              setNumber: 1,
              reps: singleItem.reps ?? 1,
              loadKg: this.loadKg(),
              success: true,
            },
          ]
        : [];

    this.saving.set(true);
    this.savedScore.set(null);
    this.photoSaved.set(false);

    this.scoreService
      .saveForBlock(block.id ?? 0, {
        level: this.level(),
        performedOn: this.day(),
        timeSeconds:
          block.scoreType === 'FOR_TIME' && this.timingMode() === 'TIMED'
            ? this.hours() * 3600 + this.minutes() * 60 + this.seconds()
            : null,
        capped: this.timingMode() === 'CAPPED',
        rounds: block.scoreType === 'AMRAP' ? this.rounds() : null,
        reps:
          block.scoreType === 'AMRAP' || block.scoreType === 'REPS' || block.scoreType === 'CALORIES' ||
          block.scoreType === 'COMPLETION' || this.timingMode() === 'CAPPED'
            ? this.reps()
            : null,
        loadKg: this.loadKg(),
        note: this.note() || null,
        sets: this.sets().length > 0 ? this.sets() : singleItemSets,
        intervals: this.buildIntervals(block.scoreType),
        substitutions: this.level() === 'SCALED' ? this.buildSubstitutions() : [],
      })
      .subscribe({
        next: (score) => {
          this.saving.set(false);
          this.toastService.success(score.personalRecord ? 'Imua ! Nouveau record enregistré.' : 'Score enregistré.');
          this.savedScore.set(score);
          this.isEditing.set(true);
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.toastService.error(toErrorMessage(error, "Impossible d'enregistrer le score"));
        },
      });
  }

  private buildIntervals(scoreType: Block['scoreType']): ScoreIntervalRequest[] {
    if (scoreType !== 'INTERVAL_REPS' && scoreType !== 'INTERVAL_CAL') {
      return [];
    }
    return this.intervals().map((value, index) => ({ roundNumber: index + 1, value }));
  }

  private buildSubstitutions(): SubstitutionRequest[] {
    const entries = Object.entries(this.itemSubstitutions());
    const substitutions: SubstitutionRequest[] = [];
    for (const [blockItemId, state] of entries) {
      if (state.enabled && state.movementId) {
        substitutions.push({
          blockItemId: Number(blockItemId),
          movementId: state.movementId,
          reps: state.reps,
          distanceMeters: state.distanceMeters,
          loadKg: state.loadKg,
          note: state.note || null,
        });
      }
    }
    return substitutions;
  }

  protected onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    const score = this.savedScore();
    if (!file || !score) {
      return;
    }
    const value = formatScoreValue(score, this.block().scoreType);
    this.photoSaving.set(true);
    composeScoreWatermark(file, [this.block().title, `${value} · ${score.level}`])
      .then((blob) => firstValueFrom(this.scoreService.uploadScorePhoto(score.id, blob)))
      .then(() => {
        this.photoSaving.set(false);
        this.photoSaved.set(true);
        this.toastService.success('Photo enregistrée avec le score en filigrane.');
      })
      .catch(() => {
        this.photoSaving.set(false);
        this.toastService.error("Impossible d'enregistrer la photo");
      })
      .finally(() => {
        input.value = '';
      });
  }
}
