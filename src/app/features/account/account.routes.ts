import { type Routes } from '@angular/router';
import { roleGuard } from '../../core/session/role-guard';
import { AccountPage } from './account-page';
import { accountResolver, accountTitleResolver } from './account-resolvers';
import { AccountFacade } from './data-access/account-facade';
import { AccountStore } from './data-access/account-store';

const policyDialog = () =>
  import('./policy-form/policy-dialog-route').then((m) => m.PolicyDialogRoute);

const underwritersOnly = roleGuard('underwriter', { fallback: 'parent' });

export default [
  {
    path: '',
    component: AccountPage,
    title: accountTitleResolver,
    resolve: { account: accountResolver },
    // Feature-scoped state: lives while an account page is open.
    providers: [AccountStore, AccountFacade],
    // Dialog routes: rendered in the page's outlet, so the page stays underneath.
    children: [
      { path: 'policies/new', loadComponent: policyDialog, canActivate: [underwritersOnly] },
      {
        path: 'policies/:policyId/edit',
        loadComponent: policyDialog,
        canActivate: [underwritersOnly],
      },
    ],
  },
] satisfies Routes;
