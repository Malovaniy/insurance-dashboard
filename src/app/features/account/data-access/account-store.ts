import { computed, inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { concatMap, EMPTY, filter, pipe, switchMap, tap } from 'rxjs';
import { AccountInsightsApi } from '../../../core/data/account-insights-api';
import { PoliciesApi } from '../../../core/data/policies-api';
import { ToastStore } from '../../../core/notifications/toast-store';
import {
  type AccountInsights,
  type Message,
  type Recommendation,
} from '../../../core/models/account-insights.model';
import { type Account } from '../../../core/models/account.model';
import { type LoadStatus } from '../../../core/models/load-status.model';
import { type Policy, type PolicyDraft } from '../../../core/models/policy.model';
import { winnabilityLevel } from '../../../shared/utils/winnability';
import { exposureDistribution, policyTotals } from './policy-aggregates';

export interface SavePolicyCommand {
  draft: PolicyDraft;
  /** Present when editing an existing policy. */
  policyId?: number;
  onSuccess?: (policy: Policy) => void;
  onError?: () => void;
}

interface AccountState {
  account: Account | null;
  policies: Policy[];
  policiesStatus: LoadStatus;
  insights: AccountInsights | null;
  insightsStatus: LoadStatus;
  messages: Message[];
  messagesStatus: LoadStatus;
  /** Ids of recommendations / messages with a write in flight (disables their buttons). */
  pendingRecommendationIds: number[];
  pendingReplyIds: number[];
  savingPolicy: boolean;
}

const initialState: AccountState = {
  account: null,
  policies: [],
  policiesStatus: 'idle',
  insights: null,
  insightsStatus: 'idle',
  messages: [],
  messagesStatus: 'idle',
  pendingRecommendationIds: [],
  pendingReplyIds: [],
  savingPolicy: false,
};

/** Temporary ids for optimistic records are negative so they never clash with server ids. */
let nextTempId = -1;

/**
 * Account page state, provided by the account route. Reads use switchMap
 * (switching accounts cancels stale requests); writes are optimistic, queued
 * with concatMap so they reach the server in order, and rolled back on failure.
 */
export const AccountStore = signalStore(
  withState(initialState),
  withComputed(({ policies, insights, account }) => ({
    policyTotals: computed(() => policyTotals(policies())),
    exposure: computed(() => exposureDistribution(policies())),
    winnability: computed(() => {
      const data = insights()?.winnability;
      return data ? { ...data, level: winnabilityLevel(data.score) } : null;
    }),
    complianceDone: computed(
      () => insights()?.compliance.items.every((item) => item.done) ?? false,
    ),
    accountId: computed(() => account()?.id ?? null),
  })),
  withMethods(
    (
      store,
      policiesApi = inject(PoliciesApi),
      insightsApi = inject(AccountInsightsApi),
      toasts = inject(ToastStore),
    ) => {
      const replacePolicy = (id: number, next: Policy | null): void =>
        patchState(store, ({ policies }) => ({
          policies: next
            ? policies.map((policy) => (policy.id === id ? next : policy))
            : policies.filter((policy) => policy.id !== id),
        }));

      const setRecommendation = (id: number, changes: Partial<Recommendation>): void =>
        patchState(store, ({ insights }) => ({
          insights: insights && {
            ...insights,
            recommendations: insights.recommendations.map((r) =>
              r.id === id ? { ...r, ...changes } : r,
            ),
          },
        }));

      return {
        loadPolicies: rxMethod<number>(
          pipe(
            tap(() => patchState(store, { policiesStatus: 'loading' })),
            switchMap((accountId) =>
              policiesApi.listByAccount(accountId).pipe(
                tapResponse({
                  next: (policies) => patchState(store, { policies, policiesStatus: 'success' }),
                  error: () => patchState(store, { policiesStatus: 'error' }),
                }),
              ),
            ),
          ),
        ),

        loadInsights: rxMethod<number>(
          pipe(
            tap(() => patchState(store, { insightsStatus: 'loading' })),
            switchMap((accountId) =>
              insightsApi.insights(accountId).pipe(
                tapResponse({
                  next: (insights) => patchState(store, { insights, insightsStatus: 'success' }),
                  error: () => patchState(store, { insightsStatus: 'error' }),
                }),
              ),
            ),
          ),
        ),

        loadMessages: rxMethod<number>(
          pipe(
            tap(() => patchState(store, { messagesStatus: 'loading' })),
            switchMap((accountId) =>
              insightsApi.messages(accountId).pipe(
                tapResponse({
                  next: (messages) => patchState(store, { messages, messagesStatus: 'success' }),
                  error: () => patchState(store, { messagesStatus: 'error' }),
                }),
              ),
            ),
          ),
        ),

        /** Optimistic create/update; the form gets callbacks to close or stay open. */
        savePolicy: rxMethod<SavePolicyCommand>(
          pipe(
            filter(() => store.account() !== null),
            tap(() => patchState(store, { savingPolicy: true })),
            concatMap((command) => {
              const accountId = store.account()?.id ?? 0;
              const previous = command.policyId
                ? store.policies().find((policy) => policy.id === command.policyId)
                : undefined;
              const optimistic: Policy = {
                ...command.draft,
                id: previous?.id ?? nextTempId--,
                accountId,
                premium: command.draft.renewalPremium,
              };

              if (previous) {
                replacePolicy(previous.id, optimistic);
              } else {
                patchState(store, ({ policies }) => ({ policies: [...policies, optimistic] }));
              }

              const request$ = previous
                ? policiesApi.update(previous.id, command.draft)
                : policiesApi.create(accountId, command.draft);

              return request$.pipe(
                tapResponse({
                  next: (saved) => {
                    replacePolicy(optimistic.id, saved);
                    toasts.success(
                      previous
                        ? `Policy ${saved.policyNo} updated.`
                        : `Policy ${saved.policyNo} added.`,
                    );
                    command.onSuccess?.(saved);
                  },
                  error: () => {
                    // Roll back exactly this change; the error toast comes from the interceptor.
                    replacePolicy(optimistic.id, previous ?? null);
                    command.onError?.();
                  },
                  finalize: () => patchState(store, { savingPolicy: false }),
                }),
              );
            }),
          ),
        ),

        /** Optimistic delete: the row goes at once and returns to its place if the server refuses. */
        deletePolicy: rxMethod<number>(
          pipe(
            concatMap((id) => {
              const index = store.policies().findIndex((policy) => policy.id === id);
              const removed = store.policies()[index];
              if (!removed) return EMPTY;
              replacePolicy(id, null);

              return policiesApi.remove(id).pipe(
                tapResponse({
                  next: () => toasts.success(`Policy ${removed.policyNo} deleted.`),
                  error: () =>
                    patchState(store, ({ policies }) => ({
                      policies: [...policies.slice(0, index), removed, ...policies.slice(index)],
                    })),
                }),
              );
            }),
          ),
        ),

        applyRecommendation: rxMethod<number>(
          pipe(
            filter((id) => !store.pendingRecommendationIds().includes(id)),
            tap((id) => {
              setRecommendation(id, { applied: true });
              patchState(store, ({ pendingRecommendationIds }) => ({
                pendingRecommendationIds: [...pendingRecommendationIds, id],
              }));
            }),
            concatMap((id) =>
              insightsApi.setRecommendationApplied(id, true).pipe(
                tapResponse({
                  next: () => toasts.success('Recommendation applied.'),
                  error: () => setRecommendation(id, { applied: false }),
                  finalize: () =>
                    patchState(store, ({ pendingRecommendationIds }) => ({
                      pendingRecommendationIds: pendingRecommendationIds.filter((p) => p !== id),
                    })),
                }),
              ),
            ),
          ),
        ),

        replyToMessage: rxMethod<{ messageId: number; body: string; onSuccess?: () => void }>(
          pipe(
            concatMap(({ messageId, body, onSuccess }) => {
              const original = store.messages().find((m) => m.id === messageId);
              if (!original) return EMPTY;
              const tempReply = {
                id: nextTempId--,
                author: 'Arthur Reed',
                body,
                sentAt: new Date().toISOString(),
              };
              const withReply = (message: Message, reply: Message['replies'][number]): Message => ({
                ...message,
                status: 'responded',
                replies: [...message.replies.filter((r) => r.id !== tempReply.id), reply],
              });
              const setMessage = (next: Message): void =>
                patchState(store, ({ messages }) => ({
                  messages: messages.map((m) => (m.id === messageId ? next : m)),
                }));

              setMessage(withReply(original, tempReply));
              patchState(store, ({ pendingReplyIds }) => ({
                pendingReplyIds: [...pendingReplyIds, messageId],
              }));

              return insightsApi.reply(messageId, body).pipe(
                tapResponse({
                  next: (saved) => {
                    const current = store.messages().find((m) => m.id === messageId) ?? original;
                    setMessage(withReply(current, saved));
                    toasts.success('Reply sent.');
                    onSuccess?.();
                  },
                  error: () => setMessage(original),
                  finalize: () =>
                    patchState(store, ({ pendingReplyIds }) => ({
                      pendingReplyIds: pendingReplyIds.filter((id) => id !== messageId),
                    })),
                }),
              );
            }),
          ),
        ),
      };
    },
  ),
  withMethods((store) => ({
    /** Switches the store to an account and (re)loads all of its sections in parallel. */
    open(account: Account): void {
      const switching = store.account()?.id !== account.id;
      patchState(store, switching ? { ...initialState, account } : { account });
      if (!switching) return;
      store.loadPolicies(account.id);
      store.loadInsights(account.id);
      store.loadMessages(account.id);
    },
  })),
);
