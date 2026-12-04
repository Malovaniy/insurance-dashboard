import { type Routes } from '@angular/router';
import { AccountPage } from './account-page';
import { accountResolver, accountTitleResolver } from './account-resolvers';
import { AccountFacade } from './data-access/account-facade';
import { AccountStore } from './data-access/account-store';

export default [
  {
    path: '',
    component: AccountPage,
    title: accountTitleResolver,
    resolve: { account: accountResolver },
    // Feature-scoped state: lives while an account page is open.
    providers: [AccountStore, AccountFacade],
  },
] satisfies Routes;
