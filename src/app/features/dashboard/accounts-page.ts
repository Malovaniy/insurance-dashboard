import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MyAccounts } from './components/my-accounts/my-accounts';

/**
 * The "Accounts" tab: the accounts list on its own page. It reuses the
 * dashboard's accounts block, store and facade (including the URL query sync);
 * every row links to the account details page.
 */
@Component({
  selector: 'app-accounts-page',
  imports: [MyAccounts],
  template: `
    <h1 class="sr-only">Accounts</h1>
    <app-my-accounts />
  `,
  styles: `
    :host {
      display: block;
      padding-top: var(--space-1);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountsPage {}
