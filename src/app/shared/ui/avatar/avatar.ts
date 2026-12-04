import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Circular initials avatar. */
@Component({
  selector: 'app-avatar',
  template: `{{ text() }}`,
  styles: `
    :host {
      display: inline-grid;
      flex-shrink: 0;
      place-items: center;
      width: var(--avatar-size, 2rem);
      height: var(--avatar-size, 2rem);
      font-size: calc(var(--avatar-size, 2rem) * 0.42);
      font-weight: 500;
      color: var(--color-text);
      text-transform: uppercase;
      background: var(--color-primary-deep);
      border-radius: 50%;
    }
  `,
  host: {
    'aria-hidden': 'true',
    '[style.--avatar-size]': 'size()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Avatar {
  readonly name = input.required<string>();
  /** Explicit initials win over the ones derived from `name`. */
  readonly initials = input<string>();
  readonly size = input('2rem');

  protected readonly text = computed(() => this.initials() ?? initialsOf(this.name()));
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : (parts[0]?.[1] ?? '');
  return `${first}${last}`.toUpperCase();
}
