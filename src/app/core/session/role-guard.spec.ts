import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Component } from '@angular/core';
import { ToastStore } from '../notifications/toast-store';
import { roleGuard } from './role-guard';
import { SessionStore } from './session-store';

@Component({ template: 'admin area' })
class AdminPage {}

@Component({ template: 'dashboard' })
class DashboardPage {}

describe('roleGuard', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'dashboard', component: DashboardPage },
          { path: 'admin', component: AdminPage, canActivate: [roleGuard('underwriter')] },
          {
            path: 'accounts/1',
            component: DashboardPage,
            children: [
              {
                path: 'edit',
                component: AdminPage,
                canActivate: [roleGuard('underwriter', { fallback: 'parent' })],
              },
            ],
          },
        ]),
      ],
    });
  });

  it('lets underwriters in', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/admin');

    expect(TestBed.inject(Router).url).toBe('/admin');
    expect(harness.routeNativeElement?.textContent).toContain('admin area');
  });

  it('redirects viewers to the dashboard and explains why', async () => {
    TestBed.inject(SessionStore).setRole('viewer');
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/admin');

    expect(TestBed.inject(Router).url).toBe('/dashboard');
    expect(TestBed.inject(ToastStore).toasts()[0]?.message).toContain(
      'requires the Underwriter role',
    );
  });

  it('can send viewers back to the parent page instead (dialog routes)', async () => {
    TestBed.inject(SessionStore).setRole('viewer');
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/accounts/1/edit');

    expect(TestBed.inject(Router).url).toBe('/accounts/1');
  });

  it('returns a UrlTree instead of navigating imperatively', () => {
    TestBed.inject(SessionStore).setRole('viewer');

    const result = TestBed.runInInjectionContext(() =>
      roleGuard('underwriter')(
        {} as Parameters<ReturnType<typeof roleGuard>>[0],
        {} as Parameters<ReturnType<typeof roleGuard>>[1],
      ),
    );

    expect(result).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/dashboard');
  });
});
