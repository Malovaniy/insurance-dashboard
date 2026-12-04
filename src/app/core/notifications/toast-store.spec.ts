import { TestBed } from '@angular/core/testing';
import { ToastStore } from './toast-store';

describe('ToastStore', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('dismisses toasts automatically after their duration', () => {
    const store = TestBed.inject(ToastStore);

    store.show('success', 'Policy saved', 1000);
    expect(store.toasts()).toHaveLength(1);

    vi.advanceTimersByTime(999);
    expect(store.toasts()).toHaveLength(1);

    vi.advanceTimersByTime(1);
    expect(store.toasts()).toEqual([]);
  });

  it('does not stack identical messages', () => {
    const store = TestBed.inject(ToastStore);

    store.error('Offline');
    store.error('Offline');

    expect(store.toasts()).toHaveLength(1);
  });
});
