import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Icon } from '../../shared/ui/icon/icon';
import { type IconName } from '../../shared/ui/icon/icon-name';
import { type ToastKind } from './toast.model';
import { ToastStore } from './toast-store';

const ICONS: Record<ToastKind, IconName> = {
  success: 'circle-check',
  info: 'circle-alert',
  warning: 'triangle-alert',
  error: 'triangle-alert',
};

/** Renders the toast queue in a polite live region (errors are announced assertively). */
@Component({
  selector: 'app-toast-outlet',
  imports: [Icon],
  template: `
    <ol class="toasts" role="list" aria-live="polite" aria-relevant="additions">
      @for (toast of store.toasts(); track toast.id) {
        <li
          class="toast"
          [attr.data-kind]="toast.kind"
          [attr.role]="toast.kind === 'error' ? 'alert' : 'status'"
        >
          <app-icon [name]="icons[toast.kind]" [size]="20" />
          <p class="toast__message">{{ toast.message }}</p>
          <button
            type="button"
            class="toast__close"
            aria-label="Dismiss notification"
            (click)="store.dismiss(toast.id)"
          >
            <app-icon name="x" [size]="16" />
          </button>
        </li>
      }
    </ol>
  `,
  styleUrl: './toast-outlet.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastOutlet {
  protected readonly store = inject(ToastStore);
  protected readonly icons = ICONS;
}
