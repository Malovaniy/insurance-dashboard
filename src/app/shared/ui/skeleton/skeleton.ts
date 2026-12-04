import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Shimmering placeholder shown while data is loading. */
@Component({
  selector: 'app-skeleton',
  template: '',
  styles: `
    :host {
      display: block;
      width: var(--skeleton-width);
      height: var(--skeleton-height);
      background: linear-gradient(
        90deg,
        var(--color-surface-raised) 25%,
        var(--color-border) 50%,
        var(--color-surface-raised) 75%
      );
      background-size: 200% 100%;
      border-radius: var(--skeleton-radius);
      animation: shimmer 1.4s ease-in-out infinite;
    }
    @keyframes shimmer {
      from {
        background-position: 100% 0;
      }
      to {
        background-position: -100% 0;
      }
    }
  `,
  host: {
    'aria-hidden': 'true',
    '[style.--skeleton-width]': 'width()',
    '[style.--skeleton-height]': 'height()',
    '[style.--skeleton-radius]': 'radius()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Skeleton {
  readonly width = input('100%');
  readonly height = input('1rem');
  readonly radius = input('var(--radius-sm)');
}
