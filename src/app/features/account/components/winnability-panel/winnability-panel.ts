import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type WinnabilityFactor } from '../../../../core/models/account-insights.model';
import { ErrorState } from '../../../../shared/ui/error-state/error-state';
import { Icon } from '../../../../shared/ui/icon/icon';
import { type ChartPoint, LineChart } from '../../../../shared/ui/line-chart/line-chart';
import { ProgressBar } from '../../../../shared/ui/progress-bar/progress-bar';
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton';
import { WinnabilityDots } from '../../../../shared/ui/winnability-dots/winnability-dots';
import { SignedPercentPipe } from '../../../../shared/pipes/signed-percent';
import { AccountFacade } from '../../data-access/account-facade';
import { Recommendations } from '../recommendations/recommendations';

interface FactorView extends WinnabilityFactor {
  rank: number;
  /** Bar length relative to the strongest factor on the page. */
  width: number;
}

/** Overall score, trend, market position and the factors behind the score. */
@Component({
  selector: 'app-winnability-panel',
  imports: [
    ErrorState,
    Icon,
    LineChart,
    ProgressBar,
    Recommendations,
    Skeleton,
    SignedPercentPipe,
    WinnabilityDots,
  ],
  templateUrl: './winnability-panel.html',
  styleUrl: './winnability-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WinnabilityPanel {
  protected readonly facade = inject(AccountFacade);

  protected readonly trend = computed<ChartPoint[]>(
    () =>
      this.facade
        .winnability()
        ?.history.map(({ month, score }) => ({ label: month, value: score })) ?? [],
  );

  protected readonly position = computed(() => {
    const winnability = this.facade.winnability();
    if (!winnability) return [];
    return [
      { label: 'Your score', value: winnability.score, own: true },
      { label: 'Market Avg', value: winnability.marketAverage, own: false },
      { label: 'Top competitor', value: winnability.topCompetitor, own: false },
    ];
  });

  protected readonly factors = computed(() => {
    const winnability = this.facade.winnability();
    if (!winnability) return null;
    const all = [...winnability.increasing, ...winnability.decreasing];
    const strongest = Math.max(1, ...all.map((factor) => Math.abs(factor.impact)));
    const toView = (factors: WinnabilityFactor[]): FactorView[] =>
      factors.map((factor, index) => ({
        ...factor,
        rank: index + 1,
        width: (Math.abs(factor.impact) / strongest) * 100,
      }));
    return {
      increasing: toView(winnability.increasing),
      decreasing: toView(winnability.decreasing),
    };
  });
}
