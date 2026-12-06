import { type Dialog, DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { Button } from '../button/button';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel: string;
}

const TITLE_ID = 'confirm-dialog-title';
const MESSAGE_ID = 'confirm-dialog-message';

/**
 * A small destructive-action confirmation. Focus starts on Cancel, so a stray
 * Enter never confirms; Escape and the backdrop cancel.
 */
@Component({
  selector: 'app-confirm-dialog',
  imports: [Button],
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialog {
  protected readonly data = inject<ConfirmDialogData>(DIALOG_DATA);
  protected readonly ref = inject<DialogRef<boolean, ConfirmDialog>>(DialogRef);
  protected readonly titleId = TITLE_ID;
  protected readonly messageId = MESSAGE_ID;
}

/** Opens a confirmation and emits once: `true` only when the user confirmed. */
export function confirmAction(dialog: Dialog, data: ConfirmDialogData): Observable<boolean> {
  return dialog
    .open<boolean, ConfirmDialogData, ConfirmDialog>(ConfirmDialog, {
      data,
      role: 'alertdialog',
      ariaLabelledBy: TITLE_ID,
      ariaDescribedBy: MESSAGE_ID,
      width: '28rem',
      maxWidth: 'calc(100vw - 2rem)',
      panelClass: 'app-dialog-panel',
      backdropClass: 'app-dialog-backdrop',
      autoFocus: '.cancel',
      restoreFocus: true,
    })
    .closed.pipe(map((confirmed) => confirmed === true));
}
