import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BoxService } from '../../../core/box/box.service';
import { ThemeService } from '../../../core/box/theme.service';

@Component({
  selector: 'app-box-settings',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './box-settings.component.html',
  styleUrl: './box-settings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BoxSettingsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly boxService = inject(BoxService);
  private readonly themeService = inject(ThemeService);

  protected readonly loading = signal(true);
  protected readonly message = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    timezone: ['', Validators.required],
    bookingOpenDays: [7, [Validators.required, Validators.min(0)]],
    cancellationHours: [2, [Validators.required, Validators.min(0)]],
    accentColor: ['#ef7a5b', [Validators.required, Validators.pattern(/^#[0-9a-fA-F]{6}$/)]],
    defaultCapacity: [12, [Validators.required, Validators.min(1)]],
    waitlistEnabled: [true],
  });

  constructor() {
    this.boxService.getSettings().subscribe({
      next: (settings) => {
        this.loading.set(false);
        this.form.patchValue(settings);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Impossible de charger les réglages');
      },
    });
  }

  protected save(): void {
    this.message.set(null);
    this.errorMessage.set(null);
    this.boxService.updateSettings(this.form.getRawValue()).subscribe({
      next: () => {
        this.message.set('Réglages enregistrés.');
        this.themeService.applyBoxTheme();
      },
      error: (error: unknown) => this.errorMessage.set(toErrorMessage(error)),
    });
  }
}

function toErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.error?.detail) {
    return error.error.detail;
  }
  return 'Une erreur est survenue';
}
