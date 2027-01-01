import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BoxService } from '../../../core/box/box.service';
import { ThemeService } from '../../../core/box/theme.service';
import { toErrorMessage } from '../../../core/common/http-error.util';
import { ToastService } from '../../../core/ui/toast/toast.service';

@Component({
  selector: 'app-box-settings',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './box-settings.component.html',
  styleUrl: './box-settings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BoxSettingsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly boxService = inject(BoxService);
  private readonly themeService = inject(ThemeService);
  private readonly toastService = inject(ToastService);

  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);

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
        this.loadError.set('Impossible de charger les réglages');
      },
    });
  }

  protected save(): void {
    this.boxService.updateSettings(this.form.getRawValue()).subscribe({
      next: () => {
        this.toastService.success('Réglages enregistrés.');
        this.themeService.applyBoxTheme();
      },
      error: (error: unknown) => this.toastService.error(toErrorMessage(error)),
    });
  }
}
