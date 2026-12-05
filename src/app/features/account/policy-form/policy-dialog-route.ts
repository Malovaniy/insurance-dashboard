import { Dialog, type DialogRef } from '@angular/cdk/dialog';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  Injector,
  input,
  type OnInit,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute, isActive, Router } from '@angular/router';
import { filter, take } from 'rxjs';
import { type Policy, type PolicyDraft } from '../../../core/models/policy.model';
import { ToastStore } from '../../../core/notifications/toast-store';
import { AccountFacade } from '../data-access/account-facade';
import {
  POLICY_DIALOG_TITLE_ID,
  type PolicyDialogData,
  PolicyFormDialog,
} from './policy-form-dialog';

/** Navigation state key used to hand a rejected draft back to a reopened dialog. */
const DRAFT_STATE_KEY = 'policyDraft';

function isPolicyDraft(value: unknown): value is PolicyDraft {
  return (
    typeof value === 'object' &&
    value !== null &&
    'policyNo' in value &&
    typeof value.policyNo === 'string' &&
    'renewalPremium' in value &&
    typeof value.renewalPremium === 'number'
  );
}

/**
 * Routed host for the policy dialog (`policies/new`, `policies/:policyId/edit`).
 * The URL is the source of truth: the dialog opens when the route activates and
 * closing it navigates back to the account, so links, reloads and the browser
 * Back button all behave. Saving is optimistic: the dialog closes at once and a
 * rejected save reopens it with the user's entries.
 */
@Component({
  selector: 'app-policy-dialog-route',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolicyDialogRoute implements OnInit {
  /** Route param, bound through `withComponentInputBinding`; absent for `policies/new`. */
  readonly policyId = input<string>();

  private readonly dialog = inject(Dialog);
  private readonly router = inject(Router);
  private readonly accountRoute = inject(ActivatedRoute).parent;
  private readonly facade = inject(AccountFacade);
  private readonly toasts = inject(ToastStore);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  private readonly restoredDraft = this.readRestoredDraft();
  private dialogRef: DialogRef<PolicyDraft, PolicyFormDialog> | null = null;
  private leaving = false;

  constructor() {
    // The role can change while the dialog is open (user menu): close it then too.
    toObservable(this.facade.canEdit)
      .pipe(
        filter((canEdit) => !canEdit),
        take(1),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.toasts.warning('Editing policies requires the Underwriter role.');
        this.leave();
      });

    this.destroyRef.onDestroy(() => {
      // Navigated away (e.g. browser Back): take the dialog down with the route.
      this.leaving = true;
      this.dialogRef?.close();
    });
  }

  ngOnInit(): void {
    const policyId = this.policyId();
    if (policyId === undefined) {
      this.open(null);
      return;
    }

    // Deep links can arrive before the account's policies have loaded.
    toObservable(this.facade.policiesStatus, { injector: this.injector })
      .pipe(
        filter((status) => status === 'success' || status === 'error'),
        take(1),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((status) => {
        const id = Number(policyId);
        const policy = Number.isInteger(id) && id > 0 ? this.facade.policy(id) : undefined;
        if (policy) {
          this.open(policy);
          return;
        }
        if (status === 'success') this.toasts.warning(`Policy #${policyId} was not found.`);
        this.leave();
      });
  }

  private open(policy: Policy | null): void {
    const data: PolicyDialogData = { policy, draft: this.restoredDraft };
    this.dialogRef = this.dialog.open<PolicyDraft, PolicyDialogData, PolicyFormDialog>(
      PolicyFormDialog,
      {
        data,
        injector: this.injector,
        ariaLabelledBy: POLICY_DIALOG_TITLE_ID,
        width: '44rem',
        maxWidth: 'calc(100vw - 2rem)',
        panelClass: 'app-dialog-panel',
        backdropClass: 'app-dialog-backdrop',
        autoFocus: '#policy-policyNo',
        // Escape and the backdrop go through the form, which asks before discarding edits.
        disableClose: true,
        restoreFocus: true,
      },
    );

    this.dialogRef.closed.pipe(take(1)).subscribe((draft) => {
      if (draft) this.save(draft, policy);
      if (!this.leaving) this.leave();
    });
  }

  private save(draft: PolicyDraft, policy: Policy | null): void {
    // Captured up front: the callback may run after this route is gone.
    const router = this.router;
    const accountRoute = this.accountRoute;
    const onAccountPage = isActive(
      router.createUrlTree(['.'], { relativeTo: accountRoute }),
      router,
      {
        paths: 'exact',
        queryParams: 'ignored',
        fragment: 'ignored',
        matrixParams: 'ignored',
      },
    );

    this.facade.savePolicy({
      draft,
      policyId: policy?.id,
      onError: () => {
        // Reopen only if the user is still on the account page with no other dialog open.
        if (!onAccountPage()) return;
        void router.navigate(policy ? ['policies', policy.id, 'edit'] : ['policies', 'new'], {
          relativeTo: accountRoute,
          state: { [DRAFT_STATE_KEY]: draft },
          scroll: 'manual',
        });
      },
    });
  }

  private leave(): void {
    if (this.leaving) return;
    this.leaving = true;
    this.dialogRef?.close();
    void this.router.navigate(['.'], {
      relativeTo: this.accountRoute,
      replaceUrl: true,
      scroll: 'manual',
    });
  }

  private readRestoredDraft(): PolicyDraft | null {
    const state: unknown = this.router.currentNavigation()?.extras.state?.[DRAFT_STATE_KEY];
    return isPolicyDraft(state) ? state : null;
  }
}
