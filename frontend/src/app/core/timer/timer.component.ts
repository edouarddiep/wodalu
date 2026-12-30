import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { TimerService } from './timer.service';
import { TimerConfig } from './timer.model';

@Component({
  selector: 'app-timer',
  standalone: true,
  templateUrl: './timer.component.html',
  styleUrl: './timer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimerComponent {
  protected readonly timerService = inject(TimerService);

  readonly config = input.required<TimerConfig>();
  readonly finished = output<number>();

  protected readonly phase = this.timerService.phase;
  protected readonly countdownValue = this.timerService.countdownValue;
  protected readonly currentRound = this.timerService.currentRound;
  protected readonly subPhase = this.timerService.subPhase;
  protected readonly capped = this.timerService.capped;

  protected readonly displayLabel = computed(() => {
    const totalSeconds = this.timerService.displaySeconds();
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  });

  protected start(): void {
    this.timerService.configure(this.config());
    this.timerService.start();
  }

  protected pause(): void {
    this.timerService.pause();
  }

  protected resume(): void {
    this.timerService.resume();
  }

  protected stop(): void {
    this.timerService.stop();
    const elapsed = this.timerService.finalElapsedSeconds();
    if (elapsed !== null) {
      this.finished.emit(elapsed);
    }
  }

  protected reset(): void {
    this.timerService.reset();
  }
}
