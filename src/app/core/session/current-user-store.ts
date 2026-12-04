import { computed, inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { CurrentUserApi } from '../data/current-user-api';
import { type CurrentUser } from '../models/user.model';

interface CurrentUserState {
  user: CurrentUser | null;
  loading: boolean;
}

/** Profile of the signed-in user, shown in the top bar. */
export const CurrentUserStore = signalStore(
  { providedIn: 'root' },
  withState<CurrentUserState>({ user: null, loading: false }),
  withComputed(({ user }) => ({
    greeting: computed(() => {
      const current = user();
      if (!current) return null;
      const tasks = current.openTasks === 1 ? '1 open task' : `${current.openTasks} open tasks`;
      return `Hi ${current.firstName}, welcome! You have ${tasks}.`;
    }),
  })),
  withMethods((store, api = inject(CurrentUserApi)) => ({
    load: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { loading: true })),
        switchMap(() =>
          api.get().pipe(
            tapResponse({
              next: (user) => patchState(store, { user, loading: false }),
              error: () => patchState(store, { loading: false }),
            }),
          ),
        ),
      ),
    ),
  })),
  withHooks({
    onInit(store) {
      store.load();
    },
  }),
);
