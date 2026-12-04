import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { mergeMap, pipe, tap, timer } from 'rxjs';
import { type Toast, type ToastKind } from './toast.model';

const DEFAULT_DURATION: Record<ToastKind, number> = {
  success: 3500,
  info: 4000,
  warning: 5000,
  error: 6000,
};

let nextToastId = 1;

/**
 * App-wide notification queue. Each toast schedules its own dismissal with an
 * RxJS timer; identical messages that are already visible are not repeated.
 */
export const ToastStore = signalStore(
  { providedIn: 'root' },
  withState<{ toasts: Toast[] }>({ toasts: [] }),
  withMethods((store) => {
    const dismiss = (id: number): void =>
      patchState(store, ({ toasts }) => ({ toasts: toasts.filter((toast) => toast.id !== id) }));

    const scheduleDismiss = rxMethod<Toast>(
      pipe(mergeMap((toast) => timer(toast.duration).pipe(tap(() => dismiss(toast.id))))),
    );

    const show = (kind: ToastKind, message: string, duration = DEFAULT_DURATION[kind]): void => {
      if (store.toasts().some((toast) => toast.kind === kind && toast.message === message)) {
        return;
      }
      const toast: Toast = { id: nextToastId++, kind, message, duration };
      patchState(store, ({ toasts }) => ({ toasts: [...toasts, toast] }));
      scheduleDismiss(toast);
    };

    return {
      dismiss,
      show,
      success: (message: string) => show('success', message),
      info: (message: string) => show('info', message),
      warning: (message: string) => show('warning', message),
      error: (message: string) => show('error', message),
    };
  }),
);
