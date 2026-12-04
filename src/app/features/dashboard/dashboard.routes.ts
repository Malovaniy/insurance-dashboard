import { type Routes } from '@angular/router';
import { Dashboard } from './dashboard';
import { DashboardFacade } from './data-access/dashboard-facade';
import { DashboardStore } from './data-access/dashboard-store';

export default [
  {
    path: '',
    component: Dashboard,
    // Feature-scoped state: created on entering the dashboard, destroyed on leaving it.
    providers: [DashboardStore, DashboardFacade],
  },
] satisfies Routes;
