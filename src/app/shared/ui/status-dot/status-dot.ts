import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';

/** Coloured dot followed by a label, e.g. "● Active". */
@Component({
  selector: 'app-status-dot',
  templateUrl: './status-dot.html',
  styleUrl: './status-dot.scss',
  host: { '[attr.data-tone]': 'tone()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusDot {
  readonly tone = input<Tone>('neutral');
}
