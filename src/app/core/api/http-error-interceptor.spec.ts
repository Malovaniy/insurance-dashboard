import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ToastStore } from '../notifications/toast-store';
import { SKIP_ERROR_TOAST } from './http-context';
import { httpErrorInterceptor } from './http-error-interceptor';

describe('httpErrorInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let toasts: InstanceType<typeof ToastStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([httpErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    toasts = TestBed.inject(ToastStore);
  });

  afterEach(() => backend.verify());

  it('shows a friendly toast for server errors and re-throws the error', () => {
    const errors: unknown[] = [];
    http.post('/api/policies', {}).subscribe({ error: (error: unknown) => errors.push(error) });

    backend
      .expectOne('/api/policies')
      .flush({ message: 'boom' }, { status: 500, statusText: 'Server Error' });

    expect(toasts.toasts().map((toast) => [toast.kind, toast.message])).toEqual([
      [
        'error',
        'Something went wrong on our side. Your changes were not saved — please try again.',
      ],
    ]);
    expect(errors).toHaveLength(1);
  });

  it('uses the server message for permission errors', () => {
    http.post('/api/policies', {}).subscribe({ error: () => undefined });

    backend
      .expectOne('/api/policies')
      .flush({ message: 'Viewers cannot modify data.' }, { status: 403, statusText: 'Forbidden' });

    expect(toasts.toasts()[0]?.message).toBe('Viewers cannot modify data.');
  });

  it('stays silent when the request opts out', () => {
    http
      .get('/api/accounts/999', { context: new HttpContext().set(SKIP_ERROR_TOAST, true) })
      .subscribe({ error: () => undefined });

    backend.expectOne('/api/accounts/999').flush(null, { status: 404, statusText: 'Not Found' });

    expect(toasts.toasts()).toEqual([]);
  });
});
