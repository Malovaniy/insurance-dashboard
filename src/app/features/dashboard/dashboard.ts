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
  template: `
    <h1 class="sr-only">Dashboard</h1>
    <div class="overview">
      <app-work-queue class="overview__queue" />
      <app-portfolio-goals class="overview__goals" />
      <div class="overview__side">
        <app-quick-actions />
        <app-market-intelligence class="overview__market" />
      </div>
    </div>
    <app-my-accounts class="accounts" />
  `,
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  constructor() {
    inject(DashboardFacade).loadOverview();
  }
}
