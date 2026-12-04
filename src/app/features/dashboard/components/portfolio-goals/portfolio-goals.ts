import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type PortfolioGoals as Goals } from '../../../../core/models/market.model';
import { CompactCurrencyPipe } from '../../../../shared/pipes/compact-currency';
import { Card } from '../../../../shared/ui/card/card';
import { ErrorState } from '../../../../shared/ui/error-state/error-state';
import { ProgressBar } from '../../../../shared/ui/progress-bar/progress-bar';
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton';
import { DashboardFacade } from '../../data-access/dashboard-facade';
import { type GaugeZone, GoalGauge } from './goal-gauge';

interface GaugeView {
  min: number;
  max: number;
  zones: GaugeZone[];
  target: number;
  targetText: string;
  caption: string;
  valueText: string;
}

/** Zones are derived from the API targets so the gauges stay correct when goals change. */
function lossRatioGauge({ lossRatio }: Goals): GaugeView {
  const { value, target, delta } = lossRatio;
  const good = value <= target;
  return {
    min: 20,
    max: 80,
    zones: [
      { from: 20, to: target - 5, tone: 'good' },
      { from: target - 5, to: target + 5, tone: 'watch' },
      { from: target + 5, to: 80, tone: 'bad' },
    ],
    target,
    targetText: `TG:${target}%`,
    caption: `${delta > 0 ? '+' : ''}${delta}% (${good ? 'GOOD' : 'OVER TARGET'})`,
    valueText: `${value}%, target ${target}%, ${good ? 'within target' : 'over target'}`,
  };
}

function retentionGauge({ renewalRetention }: Goals): GaugeView {
  const { value, targetMin, targetMax } = renewalRetention;
  const onTarget = value >= targetMin && value <= targetMax;
  return {
    min: 70,
    max: 100,
    zones: [
      { from: 70, to: 75, tone: 'bad' },
      { from: 75, to: targetMin, tone: 'watch' },
      { from: targetMin, to: targetMax, tone: 'good' },
      { from: targetMax, to: 100, tone: 'watch' },
    ],
    target: (targetMin + targetMax) / 2,
    targetText: `TG:${targetMin}-${targetMax}%`,
    caption: onTarget ? 'ON TARGET' : value < targetMin ? 'BELOW TARGET' : 'ABOVE TARGET',
    valueText: `${value}%, target ${targetMin} to ${targetMax}%`,
  };
}

@Component({
  selector: 'app-portfolio-goals',
  imports: [Card, GoalGauge, ProgressBar, Skeleton, ErrorState, CompactCurrencyPipe],
  templateUrl: './portfolio-goals.html',
  styleUrl: './portfolio-goals.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PortfolioGoals {
  protected readonly facade = inject(DashboardFacade);
  protected readonly skeletonRows = [1, 2, 3, 4];

  protected readonly view = computed(() => {
    const goals = this.facade.goals();
    if (!goals) return null;
    return {
      lossRatio: { ...lossRatioGauge(goals), value: goals.lossRatio.value },
      retention: { ...retentionGauge(goals), value: goals.renewalRetention.value },
      targets: [
        { label: 'New business target', ...goals.newBusiness },
        { label: 'Annual GWP target', ...goals.annualGwp },
      ].map((goal) => ({
        ...goal,
        percent: goal.target > 0 ? Math.round((goal.value / goal.target) * 100) : 0,
      })),
    };
  });
}
