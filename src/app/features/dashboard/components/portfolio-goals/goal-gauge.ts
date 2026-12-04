import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type ZoneTone = 'good' | 'watch' | 'bad';

export interface GaugeZone {
  from: number;
  to: number;
  tone: ZoneTone;
}

/**
 * Segmented gauge from the "Portfolio goals" design: coloured zones, a target
 * marker above the track and the current value marker with a caption below.
 */
@Component({
  selector: 'app-goal-gauge',
  template: `
    <p class="label" [id]="labelId()">{{ label() }}</p>
    <div
      class="gauge"
      role="meter"
      [attr.aria-labelledby]="labelId()"
      [attr.aria-valuemin]="min()"
      [attr.aria-valuemax]="max()"
      [attr.aria-valuenow]="value()"
      [attr.aria-valuetext]="valueText()"
    >
      <span class="target" [style.left.%]="targetPosition()" aria-hidden="true">
        <span class="target__text">{{ targetText() }}</span>
        <span class="target__arrow"></span>
      </span>
      <div class="track" aria-hidden="true">
        @for (zone of positionedZones(); track zone.from) {
          <span
            class="zone"
            [attr.data-tone]="zone.tone"
            [style.left.%]="zone.left"
            [style.width.%]="zone.width"
          ></span>
        }
        <span class="value" [style.left.%]="valuePosition()" [attr.data-tone]="valueTone()">{{
          valueLabel()
        }}</span>
      </div>
      <span
        class="marker"
        [style.left.%]="valuePosition()"
        [attr.data-tone]="valueTone()"
        aria-hidden="true"
      >
        <span class="marker__arrow"></span>
        <span class="marker__text">{{ caption() }}</span>
      </span>
    </div>
  `,
  styleUrl: './goal-gauge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoalGauge {
  readonly label = input.required<string>();
  readonly min = input.required<number>();
  readonly max = input.required<number>();
  readonly zones = input.required<readonly GaugeZone[]>();
  readonly value = input.required<number>();
  readonly valueLabel = input.required<string>();
  /** Middle of the target (single value or band). */
  readonly target = input.required<number>();
  readonly targetText = input.required<string>();
  readonly caption = input.required<string>();
  readonly valueText = input.required<string>();

  protected readonly labelId = computed(
    () =>
      `gauge-${this.label()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')}`,
  );
  protected readonly valuePosition = computed(() => this.toPercent(this.value()));
  protected readonly targetPosition = computed(() => this.toPercent(this.target()));
  protected readonly positionedZones = computed(() =>
    this.zones().map((zone) => ({
      ...zone,
      left: this.toPercent(zone.from),
      width: this.toPercent(zone.to) - this.toPercent(zone.from),
    })),
  );
  protected readonly valueTone = computed<ZoneTone>(
    () =>
      this.zones().find((zone) => this.value() >= zone.from && this.value() <= zone.to)?.tone ??
      'bad',
  );

  private toPercent(value: number): number {
    const span = this.max() - this.min();
    if (span <= 0) return 0;
    return Math.min(100, Math.max(0, ((value - this.min()) / span) * 100));
  }
}
