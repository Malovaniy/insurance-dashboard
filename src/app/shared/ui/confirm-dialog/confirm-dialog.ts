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
  template: `
    <h2 class="title" [id]="titleId">{{ data.title }}</h2>
    <p class="message" [id]="messageId">{{ data.message }}</p>
    <div class="actions">
      <button type="button" appButton="ghost" class="cancel" (click)="ref.close(false)">
        Cancel
      </button>
      <button type="button" appButton="danger" (click)="ref.close(true)">
        {{ data.confirmLabel }}
      </button>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      padding: var(--space-6);
      color: var(--color-text);
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-xl);
      box-shadow: 0 24px 64px rgb(0 0 0 / 55%);
    }

    .title {
      margin: 0;
      font-size: var(--font-size-xl);
      font-weight: 500;
    }

    .message {
      margin: 0;
      color: var(--color-text-secondary);
    }

    .actions {
      display: flex;
      gap: var(--space-3);
      justify-content: flex-end;
      margin-top: var(--space-2);
    }
  `,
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
