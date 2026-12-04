import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { ToastStore } from '../notifications/toast-store';
import { ROLE_LABELS, type Role } from './role.model';
import { SessionStore } from './session-store';

/**
 * Allows navigation only for the given roles; otherwise explains why and
 * sends the user to the dashboard.
 */
export function roleGuard(...allowed: Role[]): CanActivateFn {
  return () => {
    const role = inject(SessionStore).role();
    if (allowed.includes(role)) return true;

    inject(ToastStore).warning(
      `This area requires the ${allowed.map((r) => ROLE_LABELS[r]).join(' or ')} role. You are signed in as ${ROLE_LABELS[role]}.`,
    );
    return inject(Router).createUrlTree(['/dashboard']);
  };
}
