import { ChangeDetectionStrategy, Component, HostListener, inject } from '@angular/core';
import { ConfirmDialogService } from './confirm-dialog.service';

@Component({
  selector: 'app-confirm-dialog-host',
  standalone: true,
  templateUrl: './confirm-dialog-host.component.html',
  styleUrl: './confirm-dialog-host.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialogHostComponent {
  protected readonly confirmDialogService = inject(ConfirmDialogService);

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.confirmDialogService.request()) {
      this.confirmDialogService.respond(false);
    }
  }
}
