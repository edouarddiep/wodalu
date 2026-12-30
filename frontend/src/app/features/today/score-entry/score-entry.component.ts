import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Block } from '../../../core/program/program.model';
import { Level, ScoreSetRequest } from '../../../core/score/score.model';
import { ScoreService } from '../../../core/score/score.service';

interface SetEntry {
  blockItemId: number;
  setNumber: number;
  reps: number;
  loadKg: number | null;
  success: boolean;
}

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

  readonly block = input.required<Block>();

  protected readonly level = signal<Level>('RX');
  protected readonly hours = signal(0);
  protected readonly minutes = signal(0);
  protected readonly seconds = signal(0);
  protected readonly capped = signal(false);
  protected readonly rounds = signal<number | null>(null);
  protected readonly reps = signal<number | null>(null);
  protected readonly loadKg = signal<number | null>(null);
  protected readonly note = signal('');
  protected readonly sets = signal<SetEntry[]>([]);

  protected readonly saving = signal(false);
  protected readonly savedMessage = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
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

    this.scoreService
      .saveForBlock(block.id ?? 0, {
        level: this.level(),
        performedOn: new Date().toISOString().slice(0, 10),
        timeSeconds:
          block.scoreType === 'FOR_TIME' && !this.capped()
            ? this.hours() * 3600 + this.minutes() * 60 + this.seconds()
            : null,
        capped: this.capped(),
        rounds: block.scoreType === 'AMRAP' ? this.rounds() : null,
        reps: block.scoreType === 'AMRAP' || block.scoreType === 'REPS' || block.scoreType === 'CALORIES' || this.capped()
          ? this.reps()
          : null,
        loadKg: this.loadKg(),
        note: this.note() || null,
        sets: this.sets().length > 0 ? this.sets() : singleItemSets,
      })
      .subscribe({
        next: (score) => {
          this.saving.set(false);
          this.savedMessage.set(score.personalRecord ? 'Imua ! Nouveau record enregistré.' : 'Score enregistré.');
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.errorMessage.set(toErrorMessage(error));
        },
      });
  }
}

function toErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.error?.detail) {
    return error.error.detail;
  }
  return 'Impossible d\'enregistrer le score';
}
