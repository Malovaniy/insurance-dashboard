import {
  HttpErrorResponse,
  type HttpHandlerFn,
  type HttpInterceptorFn,
  type HttpRequest,
} from '@angular/common/http';
import { retry, throwError, timer } from 'rxjs';

/** Retries after 300 ms, then 600 ms: enough to ride out a blip without stalling the UI. */
export const RETRY_COUNT = 2;
export const RETRY_BASE_DELAY_MS = 300;

/** Network drops, rate limits and gateway errors are worth another try; 4xx answers are final. */
function isTransient(error: unknown): boolean {
  return (
    error instanceof HttpErrorResponse &&
    (error.status === 0 || error.status === 429 || error.status >= 502)
  );
}

/**
 * Retries failed reads with exponential backoff. Only GET is retried: writes
 * are not idempotent here, and their failures drive the optimistic rollback.
 * Registered after the error interceptor, so the toast appears once, after the
 * last attempt. Cancelling (switchMap) also cancels a pending retry.
 */
export const retryInterceptor: HttpInterceptorFn = (
  request: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  if (request.method !== 'GET') return next(request);

  return next(request).pipe(
    retry({
      count: RETRY_COUNT,
      delay: (error: unknown, attempt) =>
        isTransient(error)
          ? timer(RETRY_BASE_DELAY_MS * 2 ** (attempt - 1))
          : throwError(() => error),
    }),
  );
};
