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
  templateUrl: './line-chart.html',
  styleUrl: './line-chart.scss',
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
