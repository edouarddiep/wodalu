import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

interface ConfirmRequest {
  options: Required<ConfirmOptions>;
  resolve: (confirmed: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  private readonly _request = signal<ConfirmRequest | null>(null);
  readonly request = this._request.asReadonly();

  confirm(options: ConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => {
      this._request.set({
        options: {
          confirmLabel: 'Confirmer',
          cancelLabel: 'Annuler',
          danger: false,
          ...options,
        },
        resolve,
      });
    });
  }

  respond(confirmed: boolean): void {
    const current = this._request();
    if (!current) {
      return;
    }
    this._request.set(null);
    current.resolve(confirmed);
  }
}
