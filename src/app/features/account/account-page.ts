import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { type Account } from '../../core/models/account.model';
import { AccountFacade } from './data-access/account-facade';

/** Account page (blocks are added in the next step). */
@Component({
  selector: 'app-account-page',
  imports: [RouterOutlet],
  template: `
    <h1>{{ account().name }}</h1>
    <router-outlet />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountPage {
  /** Resolved by `accountResolver`, bound through `withComponentInputBinding`. */
  readonly account = input.required<Account>();

  protected readonly facade = inject(AccountFacade);

  constructor() {
    this.facade.connect(this.account);
  }
}
