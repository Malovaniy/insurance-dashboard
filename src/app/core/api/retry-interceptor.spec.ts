import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ToastStore } from '../notifications/toast-store';
import { httpErrorInterceptor } from './http-error-interceptor';
import { RETRY_BASE_DELAY_MS, retryInterceptor } from './retry-interceptor';

describe('retryInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let toasts: InstanceType<typeof ToastStore>;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([httpErrorInterceptor, retryInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    toasts = TestBed.inject(ToastStore);
  });

  afterEach(() => {
    backend.verify();
    vi.useRealTimers();
  });

  const unavailable = { status: 503, statusText: 'Service Unavailable' };

  it('retries a failed read with backoff and succeeds without a toast', () => {
    const results: unknown[] = [];
    http.get('/api/news').subscribe((value) => results.push(value));

    backend.expectOne('/api/news').flush(null, unavailable);
    vi.advanceTimersByTime(RETRY_BASE_DELAY_MS);
    backend.expectOne('/api/news').flush(null, unavailable);
    // The second retry waits twice as long.
    vi.advanceTimersByTime(RETRY_BASE_DELAY_MS);
    backend.expectNone('/api/news');
    vi.advanceTimersByTime(RETRY_BASE_DELAY_MS);
    backend.expectOne('/api/news').flush([{ id: 1 }]);

    expect(results).toEqual([[{ id: 1 }]]);
    expect(toasts.toasts()).toHaveLength(0);
  });

  it('shows one toast after the last attempt fails', () => {
    const errors: unknown[] = [];
    http.get('/api/news').subscribe({ error: (error: unknown) => errors.push(error) });

    backend.expectOne('/api/news').flush(null, unavailable);
    vi.advanceTimersByTime(RETRY_BASE_DELAY_MS);
    backend.expectOne('/api/news').flush(null, unavailable);
    vi.advanceTimersByTime(RETRY_BASE_DELAY_MS * 2);
    backend.expectOne('/api/news').flush(null, unavailable);

    expect(errors).toHaveLength(1);
    expect(toasts.toasts()).toHaveLength(1);
  });

  it('does not retry client errors or writes', () => {
    http.get('/api/accounts/999').subscribe({ error: () => undefined });
    backend.expectOne('/api/accounts/999').flush(null, { status: 404, statusText: 'Not Found' });

    http.post('/api/policies', {}).subscribe({ error: () => undefined });
    backend.expectOne('/api/policies').flush(null, unavailable);

    vi.advanceTimersByTime(RETRY_BASE_DELAY_MS * 4);
    backend.expectNone(() => true);
  });
});
