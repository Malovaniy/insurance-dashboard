import { computed, effect, inject, Injectable, type Signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, type Params, Router } from '@angular/router';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { debounceTime, distinctUntilChanged, map, pipe, tap } from 'rxjs';
import {
  type Account,
  type AccountStatus,
  type Appetite,
} from '../../../core/models/account.model';
import { type LoadStatus } from '../../../core/models/load-status.model';
import { type NewsItem, type PortfolioGoals } from '../../../core/models/market.model';
import { WORK_QUEUES, type WorkItem, type WorkQueueId } from '../../../core/models/work-item.model';
import { type TabOption } from '../../../shared/ui/tab-group/tab-group';
import { type AccountGroup } from './account-groups';
import {
  type AccountGrouping,
  type AccountSortField,
  type AccountsQuery,
  activeFilterCount,
  DEFAULT_ACCOUNTS_QUERY,
  type PageSize,
  parseAccountsQuery,
  parseQueue,
  queriesEqual,
  queueParam,
  toQueryParams,
} from './accounts-query';
import { DashboardStore } from './dashboard-store';

const QUEUE_LABELS: Record<WorkQueueId, string> = {
  assigned: 'Assigned to me',
  pending: 'Pending Review',
  referrals: 'Referrals',
};

/** Search input is debounced before it reaches the URL (and therefore the API). */
export const SEARCH_DEBOUNCE_MS = 300;

/**
 * The dashboard's public API for components: read-only signals plus intent
 * methods. The URL query string is the single source of truth for the accounts
 * view, so reload, back/forward and shared links restore the exact state.
 */
@Injectable()
export class DashboardFacade {
  private readonly store = inject(DashboardStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.queryParamMap, { requireSync: true });

  /* ---------- accounts ---------- */
  readonly query: Signal<AccountsQuery> = computed(() => parseAccountsQuery(this.params()), {
    equal: queriesEqual,
  });
  readonly accounts: Signal<Account[]> = this.store.accounts;
  readonly accountGroups: Signal<AccountGroup[]> = this.store.accountGroups;
  readonly accountsTotal: Signal<number> = this.store.accountsTotal;
  readonly accountsStatus: Signal<LoadStatus> = this.store.accountsStatus;
  readonly pageCount: Signal<number> = this.store.pageCount;
  readonly activeFilterCount = computed(() => activeFilterCount(this.query()));
  readonly hasCriteria = computed(() => this.activeFilterCount() > 0 || this.query().q !== '');

  /* ---------- work queue ---------- */
  readonly queue: Signal<WorkQueueId> = computed(() => parseQueue(this.params()));
  readonly queueTabs: Signal<TabOption[]> = computed(() => {
    const counts = this.store.queueCounts();
    return WORK_QUEUES.map((id) => ({ id, label: QUEUE_LABELS[id], count: counts[id] }));
  });
  readonly queueItems: Signal<WorkItem[]> = computed(() =>
    this.store.workItems().filter((item) => item.queue === this.queue()),
  );
  readonly workQueueStatus: Signal<LoadStatus> = this.store.workQueueStatus;

  /* ---------- widgets ---------- */
  readonly goals: Signal<PortfolioGoals | null> = this.store.goals;
  readonly goalsStatus: Signal<LoadStatus> = this.store.goalsStatus;
  readonly news: Signal<NewsItem[]> = this.store.news;
  readonly newsStatus: Signal<LoadStatus> = this.store.newsStatus;

  constructor() {
    // Every change of the (deduplicated) URL query triggers a load; switchMap in
    // the store cancels whatever is still in flight.
    this.store.loadAccounts(this.query);

    // A page beyond the last one (e.g. after narrowing filters) snaps back.
    effect(() => {
      const status = this.store.accountsStatus();
      const page = this.query().page;
      const last = this.store.pageCount();
      if (status === 'success' && page > last) {
        untracked(() => this.update({ page: last }, true));
      }
    });
  }

  /** Debounced free-text search; resets pagination. */
  readonly search = rxMethod<string>(
    pipe(
      map((text) => text.trim()),
      debounceTime(SEARCH_DEBOUNCE_MS),
      distinctUntilChanged(),
      tap((q) => this.update({ q, page: 1 }, true)),
    ),
  );

  toggleStatus(status: AccountStatus): void {
    this.update({ status: toggle(this.query().status, status), page: 1 });
  }

  toggleAppetite(appetite: Appetite): void {
    this.update({ appetite: toggle(this.query().appetite, appetite), page: 1 });
  }

  clearFilters(): void {
    this.update({ status: [], appetite: [], q: '', page: 1 });
  }

  /** Cycles a column: ascending → descending → unsorted. */
  sortBy(field: AccountSortField): void {
    const { sort, dir } = this.query();
    if (sort !== field) {
      this.update({ sort: field, dir: 'asc' });
    } else if (dir === 'asc') {
      this.update({ dir: 'desc' });
    } else {
      this.update({ sort: null, dir: 'asc' });
    }
  }

  setSort(field: AccountSortField | null, dir: AccountsQuery['dir'] = 'asc'): void {
    this.update({ sort: field, dir });
  }

  setPage(page: number): void {
    this.update({ page: Math.min(Math.max(1, page), this.pageCount()) });
  }

  setPageSize(size: PageSize): void {
    this.update({ size, page: 1 });
  }

  setGrouping(group: AccountGrouping): void {
    this.update({ group });
  }

  selectQueue(queue: WorkQueueId): void {
    this.navigate(queueParam(queue));
  }

  /** Loads the dashboard widgets (work queue, goals, news). */
  loadOverview(): void {
    this.store.loadOverview();
  }

  retryAccounts(): void {
    this.store.reloadAccounts();
  }

  retryWorkQueue(): void {
    this.store.loadWorkQueue();
  }

  retryGoals(): void {
    this.store.loadGoals();
  }

  retryNews(): void {
    this.store.loadNews();
  }

  resetAccountsView(): void {
    this.navigate(toQueryParams(DEFAULT_ACCOUNTS_QUERY));
  }

  private update(patch: Partial<AccountsQuery>, replaceUrl = false): void {
    this.navigate(toQueryParams({ ...this.query(), ...patch }), replaceUrl);
  }

  /** Query-param updates keep the scroll position: the user stays at the table. */
  private navigate(queryParams: Params, replaceUrl = false): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge',
      preserveFragment: true,
      replaceUrl,
      scroll: 'manual',
    });
  }
}

function toggle<T>(values: readonly T[], value: T): T[] {
  return values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
}
