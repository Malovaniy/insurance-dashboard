import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
} from '@angular/core';
import { type IconName } from './icon-name';

/**
 * Renders an icon from the generated SVG sprite (`public/icons.svg`).
 * Decorative by default; pass `label` when the icon conveys meaning on its own.
 */
@Component({
  selector: 'app-icon',
  templateUrl: './icon.html',
  styleUrl: './icon.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(20, { transform: numberAttribute });
  readonly strokeWidth = input(1.75, { transform: numberAttribute });
  readonly label = input<string | null>(null);

  protected readonly href = computed(() => `icons.svg#${this.name()}`);
}
