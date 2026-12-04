import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { winnabilityLevel } from '../../utils/winnability';

const DOTS = [1, 2, 3, 4] as const;

/** Four-dot winnability meter, optionally with its label inside an outlined pill. */
@Component({
  selector: 'app-winnability-dots',
  template: `
    <span class="dots" aria-hidden="true">
      @for (dot of dots; track dot) {
        <span class="dot" [class.dot--on]="dot <= level().rank"></span>
      }
    </span>
    @if (showLabel()) {
      <span class="label" aria-hidden="true">{{ level().label }}</span>
    }
  `,
  styleUrl: './winnability-dots.scss',
  host: {
    role: 'img',
    '[attr.aria-label]': 'ariaLabel()',
    '[class.outlined]': 'outlined()',
    '[style.--dot-size]': 'dotSize()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WinnabilityDots {
  readonly score = input.required<number>();
  readonly showLabel = input(false, { transform: booleanAttribute });
  readonly outlined = input(false, { transform: booleanAttribute });
  readonly dotSize = input('0.5625rem');

  protected readonly dots = DOTS;
  protected readonly level = computed(() => winnabilityLevel(this.score()));
  protected readonly ariaLabel = computed(
    () => `Winnability ${this.level().label}, score ${this.score()}%`,
  );
}
