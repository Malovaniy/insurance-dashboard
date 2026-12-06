import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MarketIntelligence } from './components/market-intelligence/market-intelligence';
import { MyAccounts } from './components/my-accounts/my-accounts';
import { PortfolioGoals } from './components/portfolio-goals/portfolio-goals';
import { QuickActions } from './components/quick-actions/quick-actions';
import { WorkQueue } from './components/work-queue/work-queue';
import { DashboardFacade } from './data-access/dashboard-facade';

/** Dashboard page: lays out the blocks; each block reads from the DashboardFacade. */
@Component({
  selector: 'app-dashboard',
  imports: [WorkQueue, PortfolioGoals, QuickActions, MarketIntelligence, MyAccounts],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  constructor() {
    inject(DashboardFacade).loadOverview();
  }
}
