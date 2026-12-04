import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CompactCurrencyPipe } from '../../../../shared/pipes/compact-currency';
import { Icon } from '../../../../shared/ui/icon/icon';
import { type ChartPoint, LineChart } from '../../../../shared/ui/line-chart/line-chart';
import { ProgressBar } from '../../../../shared/ui/progress-bar/progress-bar';
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton';
import { WinnabilityDots } from '../../../../shared/ui/winnability-dots/winnability-dots';
import { winnabilityLevel } from '../../../../shared/utils/winnability';
import { AccountFacade } from '../../data-access/account-facade';

/** The four headline cards: winnability, loss ratio, premium growth, exposure split. */
@Component({
  selector: 'app-performance-metrics',
  imports: [
    RouterLink,
    Icon,
    LineChart,
    ProgressBar,
    Skeleton,
    WinnabilityDots,
    CompactCurrencyPipe,
  ],
  templateUrl: './performance-metrics.html',
  styleUrl: './performance-metrics.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PerformanceMetrics {
  protected readonly facade = inject(AccountFacade);

  protected readonly showLossHistory = signal(false);
  protected readonly showPremiumTarget = signal(false);

  /** The account carries the score, so this card never waits for insights. */
  protected readonly winnability = computed(() => {
    const score = this.facade.account()?.winnabilityScore ?? 0;
    return { score, label: winnabilityLevel(score).label };
  });

  protected readonly performance = computed(() => this.facade.insights()?.performance ?? null);

  protected readonly lossHistory = computed<ChartPoint[]>(
    () =>
      this.performance()?.lossRatioHistory.map(({ month, value }) => ({ label: month, value })) ??
      [],
  );

  protected readonly insightsLoading = computed(() => {
    const status = this.facade.insightsStatus();
    return status === 'idle' || status === 'loading';
  });

  protected readonly exposureLoading = computed(() => {
    const status = this.facade.policiesStatus();
    return status === 'idle' || status === 'loading';
  });
}
