import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SessionStore } from '../session/session-store';
import { authHeaderInterceptor } from './auth-header-interceptor';

describe('authHeaderInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authHeaderInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  it('adds a bearer token for the current role to API requests', () => {
    http.get('/api/accounts').subscribe();

    expect(backend.expectOne('/api/accounts').request.headers.get('Authorization')).toBe(
      'Bearer mock-underwriter-token',
    );
  });

  it('follows role changes', () => {
    TestBed.inject(SessionStore).setRole('viewer');

    http.get('/api/accounts').subscribe();

    expect(backend.expectOne('/api/accounts').request.headers.get('Authorization')).toBe(
      'Bearer mock-viewer-token',
    );
  });

  it('leaves third-party requests untouched', () => {
    http.get('https://cdn.example.com/data.json').subscribe();

    expect(
      backend.expectOne('https://cdn.example.com/data.json').request.headers.has('Authorization'),
    ).toBe(false);
  });
});
