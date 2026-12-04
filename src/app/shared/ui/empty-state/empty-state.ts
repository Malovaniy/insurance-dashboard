import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from '../icon/icon';
import { type IconName } from '../icon/icon-name';

/** Friendly message for lists without results. Project actions as content. */
@Component({
  selector: 'app-empty-state',
  imports: [Icon],
  template: `
    <app-icon [name]="icon()" [size]="32" />
    <p class="title">{{ title() }}</p>
    @if (message()) {
      <p class="message">{{ message() }}</p>
    }
    <ng-content />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      align-items: center;
      padding: var(--space-8) var(--space-4);
      color: var(--color-text-muted);
      text-align: center;
    }
    .title {
      font-size: var(--font-size-lg);
      color: var(--color-text);
    }
    .message {
      max-width: 40ch;
      font-size: var(--font-size-sm);
    }
  `,
  host: { role: 'status' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyState {
  readonly title = input.required<string>();
  readonly message = input<string>();
  readonly icon = input<IconName>('inbox');
}
