import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { RedirectCommand, type ResolveFn, Router } from '@angular/router';
import { catchError, map, type Observable, of } from 'rxjs';
import { AccountsApi } from '../../core/data/accounts-api';
import { type Account } from '../../core/models/account.model';
import { ToastStore } from '../../core/notifications/toast-store';

function accountId(raw: string | null): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/**
 * Prefetches the account before the page renders. Unknown or malformed ids
 * redirect to the dashboard with an explanation instead of an empty page.
 */
export const accountResolver: ResolveFn<Account> = (route) => {
  const router = inject(Router);
  const toasts = inject(ToastStore);
  const backToDashboard = (message: string): Observable<RedirectCommand> => {
    toasts.warning(message);
    return of(new RedirectCommand(router.parseUrl('/dashboard'), { replaceUrl: true }));
  };

  const id = accountId(route.paramMap.get('id'));
  if (id === null) return backToDashboard('That account link is not valid.');

  return inject(AccountsApi)
    .getById(id)
    .pipe(
      catchError((error: unknown) =>
        backToDashboard(
          error instanceof HttpErrorResponse && error.status === 404
            ? `Account #${id} was not found.`
            : 'The account could not be loaded. Please try again.',
        ),
      ),
    );
};

/** Browser-tab title; shares the cached request with `accountResolver`. */
export const accountTitleResolver: ResolveFn<string> = (route) => {
  const id = accountId(route.paramMap.get('id'));
  if (id === null) return 'Account';
  return inject(AccountsApi)
    .getById(id)
    .pipe(
      map((account) => account.name),
      catchError(() => of('Account')),
    );
};
