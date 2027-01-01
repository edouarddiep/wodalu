import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { ToastService } from '../../../core/ui/toast/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  protected readonly submitting = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    inviteCode: ['', [Validators.required]],
    displayName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(12)]],
  });

  protected submit(): void {
    if (this.form.invalid || this.submitting()) {
      return;
    }
    this.submitting.set(true);
    this.authService.register(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/planning']),
      error: (error: unknown) => {
        this.submitting.set(false);
        this.toastService.error(toErrorMessage(error));
      },
    });
  }
}

function toErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.status === 409) {
    return 'Un compte existe déjà avec cet e-mail';
  }
  if (error instanceof HttpErrorResponse && error.status === 400) {
    return 'Code d’invitation invalide, expiré ou e-mail/mot de passe incorrects';
  }
  if (error instanceof HttpErrorResponse && error.status === 429) {
    return 'Trop de tentatives, réessaie plus tard';
  }
  return 'Une erreur est survenue, réessaie';
}
