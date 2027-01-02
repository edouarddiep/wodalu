import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { Block } from '../../../core/program/program.model';
import { TimerComponent } from '../../../core/timer/timer.component';
import { TimerConfig } from '../../../core/timer/timer.model';
import { ScoreEntryComponent } from '../score-entry/score-entry.component';
import { LeaderboardComponent } from '../leaderboard/leaderboard.component';

const BLOCK_TYPE_LABELS: Record<Block['type'], string> = {
  WARMUP: 'Warm-up',
  STRENGTH_SKILL: 'Strength / Skill',
  WOD_METCON: 'WOD / Metcon',
  FINISHER: 'Finisher',
};

@Component({
  selector: 'app-block',
  standalone: true,
  imports: [TimerComponent, ScoreEntryComponent, LeaderboardComponent],
  templateUrl: './block.component.html',
  styleUrl: './block.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlockComponent {
  readonly block = input.required<Block>();
  readonly isPast = input<boolean>(false);
  readonly isFuture = input<boolean>(false);

  protected readonly showTimer = signal(false);
  protected readonly showScoreEntry = signal(false);
  protected readonly showLeaderboard = signal(false);

  protected get typeLabel(): string {
    return BLOCK_TYPE_LABELS[this.block().type];
  }

  protected get timerConfig(): TimerConfig {
    const block = this.block();
    return {
      format: block.format,
      timeCapSeconds: block.timeCapSeconds,
      intervalSeconds: block.intervalSeconds,
      rounds: block.rounds,
      workSeconds: block.workSeconds,
      restSeconds: block.restSeconds,
    };
  }

  protected toggleTimer(): void {
    this.showTimer.update((value) => !value);
  }

  protected toggleScoreEntry(): void {
    this.showScoreEntry.update((value) => !value);
  }

  protected toggleLeaderboard(): void {
    if (!this.isPast()) {
      return;
    }
    this.showLeaderboard.update((value) => !value);
  }
}
