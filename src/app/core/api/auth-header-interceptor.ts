import { type HttpHandlerFn, type HttpInterceptorFn, type HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { SessionStore } from '../session/session-store';
import { API_URL } from './api-url';

/** Adds the mock bearer token for the active role to every API request. */
export const authHeaderInterceptor: HttpInterceptorFn = (
  request: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  if (!request.url.startsWith(inject(API_URL))) {
    return next(request);
  }
  const role = inject(SessionStore).role();
  return next(request.clone({ setHeaders: { Authorization: `Bearer mock-${role}-token` } }));
};
