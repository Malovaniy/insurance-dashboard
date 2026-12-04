import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';

/** Coloured dot followed by a label, e.g. "● Active". */
@Component({
  selector: 'app-status-dot',
  template: `<span class="dot" aria-hidden="true"></span><ng-content />`,
  styles: `
    :host {
      display: inline-flex;
      gap: 0.375rem;
      align-items: center;
      font-size: var(--font-size-sm);
      white-space: nowrap;
    }
    .dot {
      width: 0.5rem;
      height: 0.5rem;
      background: var(--dot-color);
      border-radius: 50%;
    }
    :host([data-tone='primary']) {
      --dot-color: var(--color-primary);
    }
    :host([data-tone='success']) {
      --dot-color: var(--color-success);
    }
    :host([data-tone='warning']) {
      --dot-color: var(--color-warning);
    }
    :host([data-tone='danger']) {
      --dot-color: var(--color-danger);
    }
    :host([data-tone='neutral']) {
      --dot-color: var(--color-text-muted);
    }
  `,
  host: { '[attr.data-tone]': 'tone()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusDot {
  readonly tone = input<Tone>('neutral');
}
