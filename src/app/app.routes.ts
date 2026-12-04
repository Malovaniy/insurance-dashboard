import { inject } from '@angular/core';
import { Router, type Routes } from '@angular/router';
import { Shell } from './core/layout/shell';
import { roleGuard } from './core/session/role-guard';

const comingSoon = () => import('./features/coming-soon/coming-soon').then((m) => m.ComingSoon);

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'Dashboard',
        loadChildren: () => import('./features/dashboard/dashboard.routes'),
      },
      {
        // There is no separate accounts list in scope: it lives on the dashboard.
        path: 'accounts',
        pathMatch: 'full',
        redirectTo: () => inject(Router).createUrlTree(['/dashboard'], { fragment: 'my-accounts' }),
      },
      {
        path: 'accounts/:id',
        loadChildren: () => import('./features/account/account.routes'),
      },
      { path: 'brokers', title: 'Brokers', loadComponent: comingSoon, data: { title: 'Brokers' } },
      {
        path: 'submissions',
        title: 'Submissions',
        loadComponent: comingSoon,
        data: { title: 'Submissions' },
      },
      {
        path: 'organizations',
        title: 'Organizations',
        loadComponent: comingSoon,
        data: { title: 'Organizations' },
      },
      {
        path: 'goals',
        title: 'Goals & Rules',
        loadComponent: comingSoon,
        data: { title: 'Goals & Rules' },
      },
      {
        path: 'quotes',
        title: 'Quote Builder',
        loadComponent: comingSoon,
        data: { title: 'Quote Builder' },
      },
      {
        path: 'risk-models',
        title: 'Risk Models',
        loadComponent: comingSoon,
        data: { title: 'Risk Models' },
      },
      {
        path: 'documents',
        title: 'Documents',
        loadComponent: comingSoon,
        data: { title: 'Documents Upload' },
      },
      {
        path: 'admin',
        title: 'Admin',
        canActivate: [roleGuard('underwriter')],
        loadComponent: comingSoon,
        data: { title: 'Admin' },
      },
      {
        path: '**',
        title: 'Not found',
        loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
      },
    ],
  },
];
