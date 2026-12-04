import { computed, inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { AccountsApi } from '../../../core/data/accounts-api';
import { MarketApi } from '../../../core/data/market-api';
import { WorkQueueApi } from '../../../core/data/work-queue-api';
import { type Account } from '../../../core/models/account.model';
import { type LoadStatus } from '../../../core/models/load-status.model';
import { type NewsItem, type PortfolioGoals } from '../../../core/models/market.model';
import { WORK_QUEUES, type WorkItem, type WorkQueueId } from '../../../core/models/work-item.model';
import { type AccountsQuery, DEFAULT_ACCOUNTS_QUERY, toListCriteria } from './accounts-query';
import { groupAccounts } from './account-groups';

interface DashboardState {
  accounts: Account[];
  accountsTotal: number;
  accountsStatus: LoadStatus;
  /** Query of the latest accounts request (the URL is the source of truth). */
  accountsQuery: AccountsQuery;
  workItems: WorkItem[];
  workQueueStatus: LoadStatus;
  goals: PortfolioGoals | null;
  goalsStatus: LoadStatus;
  news: NewsItem[];
  newsStatus: LoadStatus;
}

const initialState: DashboardState = {
  accounts: [],
  accountsTotal: 0,
  accountsStatus: 'idle',
  accountsQuery: DEFAULT_ACCOUNTS_QUERY,
  workItems: [],
  workQueueStatus: 'idle',
  goals: null,
  goalsStatus: 'idle',
  news: [],
  newsStatus: 'idle',
};

/**
 * Dashboard feature state. Provided by the dashboard route, so it lives exactly
 * as long as the page. Components never use it directly: see DashboardFacade.
 */
export const DashboardStore = signalStore(
  withState(initialState),
  withComputed(({ accounts, accountsTotal, accountsQuery, workItems }) => ({
    pageCount: computed(() => Math.max(1, Math.ceil(accountsTotal() / accountsQuery().size))),
    accountGroups: computed(() => groupAccounts(accounts(), accountsQuery().group)),
    queueCounts: computed(() => {
      const counts = Object.fromEntries(WORK_QUEUES.map((queue) => [queue, 0])) as Record<
        WorkQueueId,
        number
      >;
      for (const item of workItems()) counts[item.queue] += 1;
      return counts;
    }),
  })),
  withMethods(
    (
      store,
      accountsApi = inject(AccountsApi),
      workQueueApi = inject(WorkQueueApi),
      marketApi = inject(MarketApi),
    ) => ({
      /** switchMap: a newer query cancels the in-flight request ("last request wins"). */
      loadAccounts: rxMethod<AccountsQuery>(
        pipe(
          tap((query) => patchState(store, { accountsQuery: query, accountsStatus: 'loading' })),
          switchMap((query) =>
            accountsApi.list(toListCriteria(query)).pipe(
              tapResponse({
                next: ({ items, total }) =>
                  patchState(store, {
                    accounts: items,
                    accountsTotal: total,
                    accountsStatus: 'success',
                  }),
                error: () => patchState(store, { accountsStatus: 'error' }),
              }),
            ),
          ),
        ),
      ),
      loadWorkQueue: rxMethod<void>(
        pipe(
          tap(() => patchState(store, { workQueueStatus: 'loading' })),
          switchMap(() =>
            workQueueApi.list().pipe(
              tapResponse({
                next: (workItems) => patchState(store, { workItems, workQueueStatus: 'success' }),
                error: () => patchState(store, { workQueueStatus: 'error' }),
              }),
            ),
          ),
        ),
      ),
      loadGoals: rxMethod<void>(
        pipe(
          tap(() => patchState(store, { goalsStatus: 'loading' })),
          switchMap(() =>
            marketApi.portfolioGoals().pipe(
              tapResponse({
                next: (goals) => patchState(store, { goals, goalsStatus: 'success' }),
                error: () => patchState(store, { goalsStatus: 'error' }),
              }),
            ),
          ),
        ),
      ),
      loadNews: rxMethod<void>(
        pipe(
          tap(() => patchState(store, { newsStatus: 'loading' })),
          switchMap(() =>
            marketApi.news().pipe(
              tapResponse({
                next: (news) => patchState(store, { news, newsStatus: 'success' }),
                error: () => patchState(store, { newsStatus: 'error' }),
              }),
            ),
          ),
        ),
      ),
    }),
  ),
  withMethods((store) => ({
    reloadAccounts: () => store.loadAccounts(store.accountsQuery()),
    /** Dashboard-only widgets; the Accounts page shares this store without them. */
    loadOverview: () => {
      store.loadWorkQueue();
      store.loadGoals();
      store.loadNews();
    },
  })),
);
