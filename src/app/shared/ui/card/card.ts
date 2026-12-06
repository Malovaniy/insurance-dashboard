import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';

let nextCardId = 0;

/**
 * Rounded surface used by every dashboard block. When a heading is given the
 * card becomes a labelled region so screen-reader users can jump between blocks.
 */
@Component({
  selector: 'app-card',
  templateUrl: './card.html',
  styleUrl: './card.scss',
  host: {
    class: 'card',
    '[attr.role]': 'heading() ? "region" : null',
    '[attr.aria-labelledby]': 'heading() ? headingId : null',
    '[class.card--flush]': 'flush()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Card {
  readonly heading = input<string>();
  /** Removes inner padding, e.g. for edge-to-edge tables. */
  readonly flush = input(false, { transform: booleanAttribute });

  protected readonly headingId = `card-heading-${nextCardId++}`;
}
