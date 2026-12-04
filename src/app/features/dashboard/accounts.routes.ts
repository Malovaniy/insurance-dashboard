import { type Routes } from '@angular/router';
import { AccountsPage } from './accounts-page';
import { DashboardFacade } from './data-access/dashboard-facade';
import { DashboardStore } from './data-access/dashboard-store';

export default [
  {
    path: '',
    component: AccountsPage,
    // Same feature-scoped state as the dashboard, without the overview widgets.
    providers: [DashboardStore, DashboardFacade],
  },
] satisfies Routes;
