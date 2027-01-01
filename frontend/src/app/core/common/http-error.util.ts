import { HttpErrorResponse } from '@angular/common/http';

export function toErrorMessage(error: unknown, fallback = 'Une erreur est survenue'): string {
  if (error instanceof HttpErrorResponse && error.error?.detail) {
    return error.error.detail;
  }
  return fallback;
}
