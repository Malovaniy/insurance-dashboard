import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { type AccountInsights } from '../../../core/models/account-insights.model';
import { type Account } from '../../../core/models/account.model';
import { type Policy, type PolicyDraft } from '../../../core/models/policy.model';
import { ToastStore } from '../../../core/notifications/toast-store';
import { AccountStore } from './account-store';

const account = { id: 103, name: 'Maritime Logistics Corp' } as Account;

const draft: PolicyDraft = {
  policyNo: 'PR-2026-0001',
  lob: 'Property',
  status: 'Pending',
  effective: '2026-06-01',
  expiration: '2027-06-01',
  expiringTech: 0,
  expiringPremium: 0,
  renewalToTech: 0,
  renewalTech: 100_000,
  renewalPremium: 120_000,
  lossRatio: null,
  excess: false,
};

const existing: Policy = {
  ...draft,
  id: 5010,
  accountId: 103,
  policyNo: 'MC-2026-0212',
  premium: 1,
};

describe('AccountStore', () => {
  let store: InstanceType<typeof AccountStore>;
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AccountStore, provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(AccountStore);
    backend = TestBed.inject(HttpTestingController);

    store.open(account);
    backend.expectOne((r) => r.url === '/api/policies').flush([existing]);
    // Insights and messages are not under test here.
    backend.match(() => true);
  });

  it('adds a policy optimistically and swaps in the server copy', () => {
    const onSuccess = vi.fn();
    store.savePolicy({ draft, onSuccess });

    // Visible immediately, under a temporary id, before the server answers.
    expect(store.policies().map((p) => p.policyNo)).toEqual(['MC-2026-0212', 'PR-2026-0001']);
    expect(store.policies()[1]?.id).toBeLessThan(0);
    expect(store.savingPolicy()).toBe(true);

    const request = backend.expectOne({ method: 'POST', url: '/api/policies' });
    expect(request.request.body).toMatchObject({ accountId: 103, premium: 120_000 });
    request.flush({ ...draft, id: 5100, accountId: 103, premium: 120_000 });

    expect(store.policies().map((p) => p.id)).toEqual([5010, 5100]);
    expect(store.savingPolicy()).toBe(false);
    expect(onSuccess).toHaveBeenCalledWith(expect.objectContaining({ id: 5100 }));
  });

  it('rolls back a failed create and keeps the form open', () => {
    const onSuccess = vi.fn();
    const onError = vi.fn();
    store.savePolicy({ draft, onSuccess, onError });
    expect(store.policies()).toHaveLength(2);

    backend
      .expectOne({ method: 'POST', url: '/api/policies' })
      .flush(null, { status: 500, statusText: 'Server Error' });

    expect(store.policies()).toEqual([existing]);
    expect(store.savingPolicy()).toBe(false);
    expect(onError).toHaveBeenCalledOnce();
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('deletes a policy optimistically and puts it back in place when the server refuses', () => {
    const second: Policy = { ...existing, id: 5011, policyNo: 'GL-2026-1092' };
    store.savePolicy({ draft: second });
    backend.expectOne({ method: 'POST', url: '/api/policies' }).flush(second);

    store.deletePolicy(existing.id);
    expect(store.policies().map((p) => p.id)).toEqual([5011]);
    backend
      .expectOne({ method: 'DELETE', url: '/api/policies/5010' })
      .flush(null, { status: 500, statusText: 'Server Error' });
    // Back at its original position, not appended.
    expect(store.policies().map((p) => p.id)).toEqual([5010, 5011]);

    store.deletePolicy(existing.id);
    backend.expectOne({ method: 'DELETE', url: '/api/policies/5010' }).flush(null);
    expect(store.policies().map((p) => p.id)).toEqual([5011]);
    expect(TestBed.inject(ToastStore).toasts().at(-1)?.message).toBe(
      'Policy MC-2026-0212 deleted.',
    );
  });

  it('restores the previous version when an edit fails', () => {
    store.savePolicy({ policyId: existing.id, draft: { ...existing, lob: 'Umbrella' } });
    expect(store.policies()[0]?.lob).toBe('Umbrella');

    backend
      .expectOne({ method: 'PATCH', url: '/api/policies/5010' })
      .flush(null, { status: 500, statusText: 'Server Error' });

    expect(store.policies()).toEqual([existing]);
  });

  it('applies a recommendation optimistically and reverts it on error', () => {
    store.loadInsights(account.id);
    const insights = {
      performance: {},
      winnability: { score: 72 },
      compliance: { items: [] },
      attention: [],
      recommendations: [{ id: 7, applied: false }],
    } as unknown as AccountInsights;
    for (const request of backend.match(() => true)) {
      const key = request.request.url.split('/')[2] as keyof AccountInsights;
      request.flush(insights[key]);
    }
    expect(store.insightsStatus()).toBe('success');

    store.applyRecommendation(7);
    expect(store.insights()?.recommendations[0]?.applied).toBe(true);
    expect(store.pendingRecommendationIds()).toEqual([7]);

    backend
      .expectOne({ method: 'PATCH', url: '/api/recommendations/7' })
      .flush(null, { status: 500, statusText: 'Server Error' });

    expect(store.insights()?.recommendations[0]?.applied).toBe(false);
    expect(store.pendingRecommendationIds()).toEqual([]);
    expect(TestBed.inject(ToastStore).toasts()).toEqual([]);
  });
});
