import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SessionStore } from '../../../../core/session/session-store';
import { Button } from '../../../../shared/ui/button/button';
import { Card } from '../../../../shared/ui/card/card';
import { EmptyState } from '../../../../shared/ui/empty-state/empty-state';
import { ErrorState } from '../../../../shared/ui/error-state/error-state';
import { Paginator } from '../../../../shared/ui/paginator/paginator';
import { type PageSize, PAGE_SIZES } from '../../data-access/accounts-query';
import { DashboardFacade } from '../../data-access/dashboard-facade';
import { AccountsTable } from '../accounts-table/accounts-table';
import { AccountsToolbar, type SortChange } from '../accounts-toolbar/accounts-toolbar';

@Component({
  selector: 'app-my-accounts',
  imports: [Card, AccountsToolbar, AccountsTable, Paginator, EmptyState, ErrorState, Button],
  templateUrl: './my-accounts.html',
  styleUrl: './my-accounts.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyAccounts {
  protected readonly facade = inject(DashboardFacade);
  protected readonly session = inject(SessionStore);
  protected readonly pageSizes = PAGE_SIZES;

  private readonly status = this.facade.accountsStatus;
  private readonly hasRows = computed(() => this.facade.accounts().length > 0);

  /** First load (nothing to show yet) vs. refresh (keep rows, dim them). */
  protected readonly firstLoad = computed(
    () => !this.hasRows() && (this.status() === 'loading' || this.status() === 'idle'),
  );
  protected readonly refreshing = computed(() => this.hasRows() && this.status() === 'loading');
  protected readonly failed = computed(() => this.status() === 'error' && !this.hasRows());
  protected readonly empty = computed(() => this.status() === 'success' && !this.hasRows());
  protected readonly resultSummary = computed(() => {
    const total = this.facade.accountsTotal();
    return this.status() === 'success'
      ? `${total} ${total === 1 ? 'account' : 'accounts'} found`
      : '';
  });

  protected onSort({ field, dir }: SortChange): void {
    this.facade.setSort(field, dir);
  }

  protected onPageSize(size: number): void {
    this.facade.setPageSize(size as PageSize);
  }
}
