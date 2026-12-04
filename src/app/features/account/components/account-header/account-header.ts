import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { type Account } from '../../../../core/models/account.model';
import { Icon } from '../../../../shared/ui/icon/icon';

/** Breadcrumbs, logo, name, address and the account's key contacts. */
@Component({
  selector: 'app-account-header',
  imports: [RouterLink, Icon],
  templateUrl: './account-header.html',
  styleUrl: './account-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountHeader {
  readonly account = input.required<Account>();
}
