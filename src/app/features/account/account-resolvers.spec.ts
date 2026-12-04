import { Component, input } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { type Account } from '../../core/models/account.model';
import { ToastStore } from '../../core/notifications/toast-store';
import { accountResolver } from './account-resolvers';

@Component({ template: '{{ account().name }}' })
class AccountStub {
  readonly account = input.required<Account>();
}

@Component({ template: 'dashboard' })
class DashboardStub {}

describe('accountResolver', () => {
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(
          [
            { path: 'dashboard', component: DashboardStub },
            {
              path: 'accounts/:id',
              component: AccountStub,
              resolve: { account: accountResolver },
            },
          ],
          withComponentInputBinding(),
        ),
      ],
    });
    backend = TestBed.inject(HttpTestingController);
  });

  it('hands the loaded account to the page', async () => {
    const harness = await RouterTestingHarness.create();
    const navigation = harness.navigateByUrl('/accounts/103');
    (await vi.waitFor(() => backend.expectOne('/api/accounts/103'))).flush({
      id: 103,
      name: 'Maritime Logistics Corp',
    });
    await navigation;

    expect(harness.routeNativeElement?.textContent).toContain('Maritime Logistics Corp');
  });

  it('redirects an unknown account to the dashboard with a message', async () => {
    const harness = await RouterTestingHarness.create();
    const navigation = harness.navigateByUrl('/accounts/999');
    (await vi.waitFor(() => backend.expectOne('/api/accounts/999'))).flush(null, {
      status: 404,
      statusText: 'Not Found',
    });
    await navigation;

    expect(TestBed.inject(Router).url).toBe('/dashboard');
    expect(TestBed.inject(ToastStore).toasts()[0]?.message).toBe('Account #999 was not found.');
  });

  it('rejects a malformed id without calling the API', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/accounts/abc');

    expect(TestBed.inject(Router).url).toBe('/dashboard');
    backend.expectNone(() => true);
  });
});
