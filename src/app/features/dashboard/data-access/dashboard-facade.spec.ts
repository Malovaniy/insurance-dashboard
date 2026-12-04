import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { DashboardFacade, SEARCH_DEBOUNCE_MS } from './dashboard-facade';
import { DashboardStore } from './dashboard-store';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Host {
  readonly facade = inject(DashboardFacade);
}

describe('DashboardFacade (URL as source of truth)', () => {
  let backend: HttpTestingController;
  let harness: RouterTestingHarness;
  let facade: DashboardFacade;

  const accountRequests = () => backend.match((request) => request.url === '/api/accounts');
  const url = () => decodeURIComponent(TestBed.inject(Router).url);

  async function open(path: string): Promise<void> {
    harness = await RouterTestingHarness.create();
    const host = await harness.navigateByUrl(path, Host);
    facade = host.facade;
    TestBed.tick();
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'dashboard', component: Host, providers: [DashboardStore, DashboardFacade] },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    backend = TestBed.inject(HttpTestingController);
  });

  it('restores the accounts view from the URL on load', async () => {
    await open('/dashboard?q=acme&status=Active&sort=premium&dir=desc&page=2&queue=referrals');

    const [request] = accountRequests();
    expect(request?.request.params.get('q')).toBe('acme');
    expect(request?.request.params.getAll('status')).toEqual(['Active']);
    expect(request?.request.params.get('_sort')).toBe('premium');
    expect(request?.request.params.get('_order')).toBe('desc');
    expect(request?.request.params.get('_page')).toBe('2');
    expect(facade.queue()).toBe('referrals');
  });

  it('writes user intents back to the URL and reloads', async () => {
    await open('/dashboard?page=3');
    accountRequests();

    facade.toggleStatus('Under review');
    await harness.fixture.whenStable();
    TestBed.tick();

    expect(url()).toBe('/dashboard?status=Under review');
    expect(accountRequests()[0]?.request.params.getAll('status')).toEqual(['Under review']);

    facade.sortBy('renewalDate');
    await harness.fixture.whenStable();
    expect(url()).toContain('sort=renewalDate');

    facade.selectQueue('pending');
    await harness.fixture.whenStable();
    expect(url()).toContain('queue=pending');
    expect(url()).toContain('status=Under review');
  });

  it('debounces search input before touching the URL', async () => {
    vi.useFakeTimers();
    try {
      await open('/dashboard');
      accountRequests();

      facade.search('mar');
      facade.search('maritime ');
      vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS - 1);
      expect(url()).toBe('/dashboard');

      vi.advanceTimersByTime(1);
      await vi.runAllTimersAsync();
      expect(url()).toBe('/dashboard?q=maritime');
    } finally {
      vi.useRealTimers();
    }
  });
});
