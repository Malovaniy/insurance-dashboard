import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { type Account } from '../../../core/models/account.model';
import { type WorkItem } from '../../../core/models/work-item.model';
import { DEFAULT_ACCOUNTS_QUERY } from './accounts-query';
import { DashboardStore } from './dashboard-store';

const account = (id: number, name: string): Account =>
  ({ id, name, status: 'Active', appetite: 'High' }) as Account;

describe('DashboardStore', () => {
  let store: InstanceType<typeof DashboardStore>;
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DashboardStore, provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(DashboardStore);
    backend = TestBed.inject(HttpTestingController);
  });

  it('cancels a stale accounts request so the last query wins', () => {
    store.loadAccounts({ ...DEFAULT_ACCOUNTS_QUERY, q: 'mar' });
    store.loadAccounts({ ...DEFAULT_ACCOUNTS_QUERY, q: 'maritime' });

    const requests = backend.match((request) => request.url === '/api/accounts');
    expect(requests).toHaveLength(2);
    expect(requests[0]?.cancelled).toBe(true);
    expect(requests[1]?.request.params.get('q')).toBe('maritime');
    expect(store.accountsStatus()).toBe('loading');

    requests[1]?.flush([account(103, 'Maritime Logistics Corp')], {
      headers: { 'X-Total-Count': '1' },
    });

    expect(store.accounts().map((a) => a.name)).toEqual(['Maritime Logistics Corp']);
    expect(store.accountsTotal()).toBe(1);
    expect(store.accountsStatus()).toBe('success');
    expect(store.accountsQuery().q).toBe('maritime');
  });

  it('maps the query to json-server params and derives the page count', () => {
    store.loadAccounts({
      ...DEFAULT_ACCOUNTS_QUERY,
      status: ['Active', 'Prospect'],
      sort: 'premium',
      dir: 'desc',
      page: 2,
      size: 5,
    });

    const request = backend.expectOne((r) => r.url === '/api/accounts');
    expect(request.request.params.getAll('status')).toEqual(['Active', 'Prospect']);
    expect(request.request.params.get('_sort')).toBe('premium');
    expect(request.request.params.get('_order')).toBe('desc');
    expect(request.request.params.get('_page')).toBe('2');
    expect(request.request.params.get('_limit')).toBe('5');

    request.flush([account(1, 'A')], { headers: { 'X-Total-Count': '12' } });
    expect(store.pageCount()).toBe(3);
  });

  it('keeps the previous rows and flags an error when a request fails', () => {
    store.loadAccounts(DEFAULT_ACCOUNTS_QUERY);
    backend
      .expectOne((r) => r.url === '/api/accounts')
      .flush([account(1, 'A')], { headers: { 'X-Total-Count': '1' } });

    store.loadAccounts({ ...DEFAULT_ACCOUNTS_QUERY, page: 2 });
    backend
      .expectOne((r) => r.url === '/api/accounts')
      .flush(null, { status: 500, statusText: 'Server Error' });

    expect(store.accountsStatus()).toBe('error');
    expect(store.accounts().map((a) => a.name)).toEqual(['A']);
  });

  it('derives work-queue tab counters from the loaded items', () => {
    const items = [
      { id: 1, queue: 'assigned' },
      { id: 2, queue: 'assigned' },
      { id: 3, queue: 'referrals' },
    ] as WorkItem[];

    store.loadOverview();
    backend.expectOne((r) => r.url === '/api/workQueue').flush(items);

    expect(store.queueCounts()).toEqual({ assigned: 2, pending: 0, referrals: 1 });
    expect(store.workQueueStatus()).toBe('success');
  });
});
