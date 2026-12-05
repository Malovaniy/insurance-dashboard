import { inject, Injectable, type Signal } from '@angular/core';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { distinctUntilChanged, type Observable, pipe, tap } from 'rxjs';
import { PoliciesApi } from '../../../core/data/policies-api';
import { type AccountInsights, type Message } from '../../../core/models/account-insights.model';
import { type Account } from '../../../core/models/account.model';
import { type LoadStatus } from '../../../core/models/load-status.model';
import { type Policy } from '../../../core/models/policy.model';
import { SessionStore } from '../../../core/session/session-store';
import { AccountStore, type SavePolicyCommand } from './account-store';
import { type ExposureShare, type PolicyTotals } from './policy-aggregates';

/** The account page's public API: read-only signals plus intent methods. */
@Injectable()
export class AccountFacade {
  private readonly store = inject(AccountStore);
  private readonly session = inject(SessionStore);
  private readonly policiesApi = inject(PoliciesApi);

  readonly account: Signal<Account | null> = this.store.account;
  readonly policies: Signal<Policy[]> = this.store.policies;
  readonly policiesStatus: Signal<LoadStatus> = this.store.policiesStatus;
  readonly policyTotals: Signal<PolicyTotals> = this.store.policyTotals;
  readonly exposure: Signal<ExposureShare[]> = this.store.exposure;
  readonly insights: Signal<AccountInsights | null> = this.store.insights;
  readonly insightsStatus: Signal<LoadStatus> = this.store.insightsStatus;
  readonly winnability = this.store.winnability;
  readonly complianceDone: Signal<boolean> = this.store.complianceDone;
  readonly messages: Signal<Message[]> = this.store.messages;
  readonly messagesStatus: Signal<LoadStatus> = this.store.messagesStatus;
  readonly pendingRecommendationIds: Signal<number[]> = this.store.pendingRecommendationIds;
  readonly pendingReplyIds: Signal<number[]> = this.store.pendingReplyIds;
  readonly savingPolicy: Signal<boolean> = this.store.savingPolicy;
  readonly canEdit: Signal<boolean> = this.session.canEdit;

  /** Follows the resolved account (a signal from the route) and loads its sections. */
  readonly connect = rxMethod<Account>(
    pipe(
      distinctUntilChanged((a, b) => a.id === b.id),
      tap((account) => this.store.open(account)),
    ),
  );

  policy(id: number): Policy | undefined {
    return this.store.policies().find((policy) => policy.id === id);
  }

  /** Backs the policy form's async validator; stateless, so it bypasses the store. */
  isPolicyNumberUnique(policyNo: string, excludeId?: number): Observable<boolean> {
    return this.policiesApi.isPolicyNumberUnique(policyNo, excludeId);
  }

  savePolicy(command: SavePolicyCommand): void {
    this.store.savePolicy(command);
  }

  deletePolicy(id: number): void {
    this.store.deletePolicy(id);
  }

  applyRecommendation(id: number): void {
    this.store.applyRecommendation(id);
  }

  reply(messageId: number, body: string, onSuccess?: () => void): void {
    this.store.replyToMessage({ messageId, body, onSuccess });
  }

  retryPolicies(): void {
    this.reload((id) => this.store.loadPolicies(id));
  }

  retryInsights(): void {
    this.reload((id) => this.store.loadInsights(id));
  }

  retryMessages(): void {
    this.reload((id) => this.store.loadMessages(id));
  }

  private reload(load: (accountId: number) => void): void {
    const id = this.store.accountId();
    if (id !== null) load(id);
  }
}
