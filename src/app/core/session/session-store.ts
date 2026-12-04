import { computed } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { isRole, type Role } from './role.model';

const STORAGE_KEY = 'insurance-dashboard.role';

/**
 * The only intentionally global state: the mock role of the signed-in user.
 * It has no HTTP dependency so the auth interceptor can read it safely.
 */
export const SessionStore = signalStore(
  { providedIn: 'root' },
  withState<{ role: Role }>({ role: 'underwriter' }),
  withComputed(({ role }) => ({
    canEdit: computed(() => role() === 'underwriter'),
  })),
  withMethods((store) => ({
    setRole(role: Role): void {
      patchState(store, { role });
      localStorage.setItem(STORAGE_KEY, role);
    },
  })),
  withHooks({
    onInit(store) {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (isRole(saved)) patchState(store, { role: saved });
    },
  }),
);
