import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
} from '@angular/core';

export type ProgressTone = 'primary' | 'success' | 'warning';

/**
 * Horizontal gradient bar. Content projected into the component is rendered
 * inside the filled part (e.g. "$8.1M").
 */
@Component({
  selector: 'app-progress-bar',
  template: ` <span class="fill" [style.width.%]="percent()"><ng-content /></span> `,
  styleUrl: './progress-bar.scss',
  host: {
    role: 'progressbar',
    '[attr.aria-label]': 'label()',
    '[attr.aria-valuenow]': 'value()',
    '[attr.aria-valuemin]': '0',
    '[attr.aria-valuemax]': 'max()',
    '[attr.aria-valuetext]': 'valueText()',
    '[attr.data-tone]': 'tone()',
    '[style.--bar-height]': 'height()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressBar {
  readonly value = input.required({ transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly label = input.required<string>();
  readonly valueText = input<string>();
  readonly tone = input<ProgressTone>('primary');
  readonly height = input('1.5rem');

  protected readonly percent = computed(() => {
    const max = this.max();
    if (max <= 0) return 0;
    return Math.min(100, Math.max(0, (this.value() / max) * 100));
  });
}
