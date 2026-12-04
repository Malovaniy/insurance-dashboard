import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Card } from '../../../../shared/ui/card/card';
import { EmptyState } from '../../../../shared/ui/empty-state/empty-state';
import { ErrorState } from '../../../../shared/ui/error-state/error-state';
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton';
import { DashboardFacade } from '../../data-access/dashboard-facade';

const SEVERITY_LABELS = {
  high: 'High impact',
  medium: 'Medium impact',
  low: 'Low impact',
} as const;

@Component({
  selector: 'app-market-intelligence',
  imports: [Card, Skeleton, ErrorState, EmptyState, DatePipe],
  templateUrl: './market-intelligence.html',
  styleUrl: './market-intelligence.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarketIntelligence {
  protected readonly facade = inject(DashboardFacade);
  protected readonly severityLabels = SEVERITY_LABELS;
  protected readonly skeletonRows = [1, 2, 3];
}
