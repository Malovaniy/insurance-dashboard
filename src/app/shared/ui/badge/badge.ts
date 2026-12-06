import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type Tone } from '../status-dot/status-dot';

export type BadgeAppearance = 'solid' | 'soft' | 'outline';

/** Small pill label: loss-ratio chips, appetite, triage score, message status. */
@Component({
  selector: 'app-badge',
  templateUrl: './badge.html',
  styleUrl: './badge.scss',
  host: {
    '[attr.data-tone]': 'tone()',
    '[attr.data-appearance]': 'appearance()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Badge {
  readonly tone = input<Tone>('primary');
  readonly appearance = input<BadgeAppearance>('solid');
}
