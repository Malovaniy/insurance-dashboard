import { inject } from '@angular/core';
import { type CanActivateFn, createUrlTreeFromSnapshot, Router } from '@angular/router';
import { ToastStore } from '../notifications/toast-store';
import { ROLE_LABELS, type Role } from './role.model';
import { SessionStore } from './session-store';

export interface RoleGuardOptions {
  /**
   * Where to send a user without access: the dashboard (default) or the parent
   * route, which suits dialog routes such as `accounts/:id/policies/new`.
   */
  fallback?: 'dashboard' | 'parent';
}

/**
 * Allows navigation only for the given roles; otherwise explains why and
 * redirects with a UrlTree.
 */
export function roleGuard(
  allowed: Role | readonly Role[],
  { fallback = 'dashboard' }: RoleGuardOptions = {},
): CanActivateFn {
  const roles: readonly Role[] = typeof allowed === 'string' ? [allowed] : allowed;

  return (route) => {
    const role = inject(SessionStore).role();
    if (roles.includes(role)) return true;

    inject(ToastStore).warning(
      `This area requires the ${roles.map((r) => ROLE_LABELS[r]).join(' or ')} role. You are signed in as ${ROLE_LABELS[role]}.`,
    );
    return fallback === 'parent' && route.parent
      ? createUrlTreeFromSnapshot(route.parent, ['.'])
      : inject(Router).createUrlTree(['/dashboard']);
  };
}
