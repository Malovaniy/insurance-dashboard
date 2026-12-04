import {
  HttpErrorResponse,
  type HttpHandlerFn,
  type HttpInterceptorFn,
  type HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastStore } from '../notifications/toast-store';
import { SKIP_ERROR_TOAST } from './http-context';
import { httpErrorMessage } from './http-error-messages';

/**
 * Centralised error handling: shows a friendly toast for failed requests and
 * re-throws so callers can still react (e.g. roll back an optimistic update).
 * Cancelled requests never reach this point because they do not error.
 */
export const httpErrorInterceptor: HttpInterceptorFn = (
  request: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  const toasts = inject(ToastStore);

  return next(request).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && !request.context.get(SKIP_ERROR_TOAST)) {
        toasts.error(httpErrorMessage(error));
      }
      return throwError(() => error);
    }),
  );
};
