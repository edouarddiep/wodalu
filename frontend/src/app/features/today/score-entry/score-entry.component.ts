import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { CatalogueService } from '../../../core/catalogue/catalogue.service';
import { Movement, MovementCategory } from '../../../core/catalogue/catalogue.model';
import { movementCategoryOf } from '../../../core/catalogue/catalogue.util';
import { Block } from '../../../core/program/program.model';
import { formatScoreValue } from '../../../core/score/score-format.util';
import { composeScoreWatermark } from '../../../core/score/score-watermark.util';
import { Level, ScoreDto, ScoreIntervalRequest, ScoreSetRequest, SubstitutionRequest } from '../../../core/score/score.model';
import { ScoreService } from '../../../core/score/score.service';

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
  imports: [FormsModule],
  templateUrl: './score-entry.component.html',
  styleUrl: './score-entry.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScoreEntryComponent implements OnInit {
  private readonly scoreService = inject(ScoreService);
  private readonly catalogueService = inject(CatalogueService);

  readonly block = input.required<Block>();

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
  protected readonly intervals = signal<number[]>([]);
  protected readonly intervalsTotal = computed(() => this.intervals().reduce((sum, value) => sum + (value || 0), 0));
  protected readonly movements = signal<Movement[]>([]);
  protected readonly itemSubstitutions = signal<Record<number, ItemSubstitutionState>>({});

  protected readonly saving = signal(false);
  protected readonly savedMessage = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly savedScore = signal<ScoreDto | null>(null);
  protected readonly photoSaving = signal(false);
  protected readonly photoSaved = signal(false);

  ngOnInit(): void {
    this.catalogueService.searchMovements('', 200).subscribe((page) => this.movements.set(page.content));
    const items = this.block().items;
    const setEntries: SetEntry[] = [];
    items.forEach((item) => {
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

    const block = this.block();
    if (block.scoreType === 'INTERVAL_REPS' || block.scoreType === 'INTERVAL_CAL') {
      this.intervals.set(new Array(block.rounds ?? 0).fill(0));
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

  protected updateSetSuccess(index: number, success: boolean): void {
    this.sets.update((current) => current.map((set, i) => (i === index ? { ...set, success } : set)));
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
    this.savedMessage.set(null);
    this.errorMessage.set(null);
    this.savedScore.set(null);
    this.photoSaved.set(false);

    this.scoreService
      .saveForBlock(block.id ?? 0, {
        level: this.level(),
        performedOn: new Date().toISOString().slice(0, 10),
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
          this.savedMessage.set(score.personalRecord ? 'Imua ! Nouveau record enregistré.' : 'Score enregistré.');
          this.savedScore.set(score);
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.errorMessage.set(toErrorMessage(error));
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
      })
      .catch(() => {
        this.photoSaving.set(false);
        this.errorMessage.set("Impossible d'enregistrer la photo");
      })
      .finally(() => {
        input.value = '';
      });
  }
}

function toErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.error?.detail) {
    return error.error.detail;
  }
  return 'Impossible d\'enregistrer le score';
}
