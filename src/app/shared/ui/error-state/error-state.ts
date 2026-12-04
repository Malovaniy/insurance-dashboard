import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Button } from '../button/button';
import { Icon } from '../icon/icon';

/** Inline error block with an optional retry action. */
@Component({
  selector: 'app-error-state',
  imports: [Icon, Button],
  template: `
    <app-icon name="triangle-alert" [size]="28" />
    <p class="message">{{ message() }}</p>
    <button type="button" appButton="outline" size="sm" (click)="retry.emit()">
      <app-icon name="refresh-cw" [size]="16" />
      Try again
    </button>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      align-items: center;
      padding: var(--space-8) var(--space-4);
      color: var(--color-danger-text);
      text-align: center;
    }
    .message {
      max-width: 44ch;
      color: var(--color-text);
    }
  `,
  host: { role: 'alert' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorState {
  readonly message = input('Something went wrong while loading this section.');
  readonly retry = output();
}
