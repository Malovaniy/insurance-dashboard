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
  templateUrl: './toast-outlet.html',
  styleUrl: './toast-outlet.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastOutlet {
  protected readonly store = inject(ToastStore);
  protected readonly icons = ICONS;
}
