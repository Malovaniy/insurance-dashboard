import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export interface ChartPoint {
  label: string;
  value: number;
}

interface Tick {
  label: string;
  /** Horizontal position in percent of the plot width. */
  x: number;
  edge: 'start' | 'end' | null;
}

/** Plot area in viewBox units; strokes stay crisp via `non-scaling-stroke`. */
const WIDTH = 100;
const HEIGHT = 40;
const PADDING = 3;

/**
 * Minimal responsive SVG line chart (no chart library). Axis labels are HTML so
 * the text does not stretch with the plot; the data is also exposed as a
 * visually hidden table for screen readers.
 */
@Component({
  selector: 'app-line-chart',
  template: `
    <svg
      class="plot"
      [attr.viewBox]="viewBox"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path class="line" [attr.d]="path()" vector-effect="non-scaling-stroke" />
    </svg>
    <div class="ticks" aria-hidden="true">
      @for (tick of ticks(); track tick.x) {
        <span class="tick" [style.left.%]="tick.x" [attr.data-edge]="tick.edge">{{
          tick.label
        }}</span>
      }
    </div>
    <table class="sr-only">
      <caption>
        {{
          label()
        }}
      </caption>
      <tbody>
        @for (point of points(); track $index) {
          <tr>
            <th scope="row">{{ point.label }}</th>
            <td>{{ point.value }}{{ unit() }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
  styles: `
    :host {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      min-width: 0;
    }
    .plot {
      display: block;
      width: 100%;
      height: var(--chart-height, 3rem);
      overflow: visible;
    }
    .line {
      fill: none;
      stroke: var(--chart-color, var(--color-primary));
      stroke-width: 2.5;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .ticks {
      position: relative;
      height: 1.25rem;
      font-size: var(--font-size-sm);
      color: var(--color-text-muted);
    }
    .tick {
      position: absolute;
      top: 0;
      transform: translateX(-50%);
      white-space: nowrap;
    }
    .tick[data-edge='start'] {
      transform: none;
    }
    .tick[data-edge='end'] {
      transform: translateX(-100%);
    }
  `,
  host: { role: 'figure', '[attr.aria-label]': 'label()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LineChart {
  readonly points = input.required<readonly ChartPoint[]>();
  readonly label = input.required<string>();
  readonly unit = input('');
  /** Label every n-th point (the last one is always labelled). */
  readonly tickEvery = input(2);
  /** Replaces the last tick's label, e.g. "Now". */
  readonly lastLabel = input<string>();

  protected readonly viewBox = `0 0 ${WIDTH} ${HEIGHT}`;

  private readonly coordinates = computed(() => {
    const points = this.points();
    const values = points.map((point) => point.value);
    const min = Math.min(...values);
    const range = Math.max(...values) - min || 1;
    const step = points.length > 1 ? WIDTH / (points.length - 1) : 0;
    return points.map((point, index) => ({
      x: index * step,
      y: PADDING + (1 - (point.value - min) / range) * (HEIGHT - 2 * PADDING),
    }));
  });

  protected readonly path = computed(() =>
    this.coordinates()
      .map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`)
      .join(' '),
  );

  protected readonly ticks = computed<Tick[]>(() => {
    const points = this.points();
    const last = points.length - 1;
    const every = Math.max(1, this.tickEvery());
    return points.flatMap((point, index) => {
      const isLast = index === last;
      // Skip a tick that would collide with the last one.
      if (!isLast && (index % every !== 0 || last - index < every)) return [];
      const x = last > 0 ? (index / last) * 100 : 0;
      const edge = index === 0 ? 'start' : isLast ? 'end' : null;
      return [{ label: isLast ? (this.lastLabel() ?? point.label) : point.label, x, edge }];
    });
  });
}
