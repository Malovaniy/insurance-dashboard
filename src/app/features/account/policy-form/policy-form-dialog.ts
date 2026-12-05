import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { type AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { defer, exhaustMap, filter, merge, of, Subject, take } from 'rxjs';
import {
  LINES_OF_BUSINESS,
  type Policy,
  type PolicyDraft,
  POLICY_STATUSES,
} from '../../../core/models/policy.model';
import { Button } from '../../../shared/ui/button/button';
import { Icon } from '../../../shared/ui/icon/icon';
import { AccountFacade } from '../data-access/account-facade';
import {
  createPolicyForm,
  LOSS_RATIO_MAX,
  type MoneyField,
  type PolicyForm,
  toPolicyDraft,
  toPolicyDraftFromPolicy,
} from './policy-form';
import { POLICY_NUMBER_EXAMPLE } from './policy-validators';

export const POLICY_DIALOG_TITLE_ID = 'policy-dialog-title';

export interface PolicyDialogData {
  /** The policy being edited; `null` creates a new one. */
  policy: Policy | null;
  /** Values to restore after a save that the server rejected. */
  draft: PolicyDraft | null;
}

type FieldName = keyof PolicyForm['controls'];

const MONEY_LABELS: Record<MoneyField, string> = {
  expiringTech: 'Expiring tech',
  expiringPremium: 'Expiring premium',
  renewalToTech: 'Renewal to tech',
  renewalTech: 'Renewal tech',
  renewalPremium: 'Renewal premium',
};

/** Resolves once async validation settles, so a submit during the uniqueness check still works. */
function settledStatus(control: AbstractControl) {
  return defer(() =>
    control.pending
      ? control.statusChanges.pipe(
          filter((status) => status !== 'PENDING'),
          take(1),
        )
      : of(control.status),
  );
}

/**
 * Create / edit form for a policy. It only collects a valid draft and closes
 * with it; the route that opened the dialog saves it optimistically.
 */
@Component({
  selector: 'app-policy-form-dialog',
  imports: [Button, Icon, ReactiveFormsModule],
  templateUrl: './policy-form-dialog.html',
  styleUrl: './policy-form-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolicyFormDialog {
  private readonly data = inject<PolicyDialogData>(DIALOG_DATA);
  private readonly dialogRef = inject<DialogRef<PolicyDraft, PolicyFormDialog>>(DialogRef);
  private readonly facade = inject(AccountFacade);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly titleId = POLICY_DIALOG_TITLE_ID;
  protected readonly editing = this.data.policy !== null;
  protected readonly restored = this.data.draft !== null;
  protected readonly lobs = LINES_OF_BUSINESS;
  protected readonly statuses = POLICY_STATUSES;
  protected readonly moneyFields = Object.entries(MONEY_LABELS) as [MoneyField, string][];
  protected readonly lossRatioMax = LOSS_RATIO_MAX;
  protected readonly policyNumberExample = POLICY_NUMBER_EXAMPLE;

  protected readonly form = createPolicyForm(
    this.data.draft ?? (this.data.policy ? toPolicyDraftFromPolicy(this.data.policy) : null),
    (policyNo) => this.facade.isPolicyNumberUnique(policyNo, this.data.policy?.id),
    this.data.policy?.policyNo,
  );

  protected readonly submitted = signal(false);
  /** Set when the user tries to close a form with unsaved edits. */
  protected readonly confirmingDiscard = signal(false);
  private readonly submits = new Subject<void>();

  /**
   * Reactive Forms state is not signal-tracked in templates, so every form event
   * (value, status, touched, async result) bumps this signal and the derived
   * view state below recomputes. That keeps the OnPush/zoneless view in sync.
   */
  private readonly formEvent = toSignal(this.form.events, { initialValue: null });

  protected readonly checkingNumber = computed(() => {
    this.formEvent();
    return this.form.controls.policyNo.pending;
  });

  protected readonly errors = computed((): Partial<Record<FieldName, string>> => {
    this.formEvent();
    const submitted = this.submitted();
    const visible = (name: FieldName) => submitted || this.form.controls[name].touched;
    const has = (name: FieldName, error: string) => this.form.controls[name].hasError(error);
    const group = (error: string) => this.form.hasError(error);
    const errors: Partial<Record<FieldName, string>> = {};

    if (visible('policyNo')) {
      if (has('policyNo', 'required')) errors.policyNo = 'Enter a policy number.';
      else if (has('policyNo', 'policyNumberFormat'))
        errors.policyNo = `Use the format ${POLICY_NUMBER_EXAMPLE}.`;
    }
    // A server-confirmed clash is shown as soon as it is known, without waiting for blur.
    if (has('policyNo', 'policyNumberTaken')) {
      errors.policyNo = 'This policy number is already in use.';
    }
    if (visible('lob') && has('lob', 'required')) errors.lob = 'Choose a line of business.';

    const datesVisible = submitted || this.form.controls.status.dirty;
    if (visible('effective') || datesVisible) {
      if (group('effectiveRequired')) errors.effective = 'Enter the effective date.';
    }
    if (visible('expiration') || datesVisible) {
      if (group('expirationRequired')) errors.expiration = 'Enter the expiration date.';
      else if (group('dateOrder')) errors.expiration = 'Must be after the effective date.';
    }

    for (const [name, label] of this.moneyFields) {
      if (!visible(name)) continue;
      if (has(name, 'required')) errors[name] = `Enter the ${label.toLowerCase()}.`;
      else if (has(name, 'min')) errors[name] = 'Cannot be negative.';
    }
    if (visible('lossRatio') && (has('lossRatio', 'min') || has('lossRatio', 'max'))) {
      errors.lossRatio = `Use a value from 0 to ${LOSS_RATIO_MAX}.`;
    }
    return errors;
  });

  protected readonly errorCount = computed(() => Object.keys(this.errors()).length);

  constructor() {
    if (this.restored) this.form.markAllAsTouched();

    this.submits
      .pipe(
        exhaustMap(() => settledStatus(this.form)),
        filter((status) => {
          if (status === 'VALID') return true;
          this.focusFirstError();
          return false;
        }),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.dialogRef.close(toPolicyDraft(this.form.getRawValue())));

    merge(
      this.dialogRef.backdropClick,
      this.dialogRef.keydownEvents.pipe(filter((event) => event.key === 'Escape')),
    )
      .pipe(takeUntilDestroyed())
      .subscribe((event) => {
        event.preventDefault();
        this.cancel();
      });
  }

  protected submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.submits.next();
  }

  /** Closes at once when nothing would be lost; otherwise asks first (a second request discards). */
  protected cancel(): void {
    const hasEdits = this.form.dirty || this.restored;
    if (!hasEdits || this.confirmingDiscard()) {
      this.dialogRef.close();
      return;
    }
    this.confirmingDiscard.set(true);
    afterNextRender(
      () => this.host.nativeElement.querySelector<HTMLElement>('.keep-editing')?.focus(),
      { injector: this.injector },
    );
  }

  protected keepEditing(): void {
    this.confirmingDiscard.set(false);
    afterNextRender(
      () => this.host.nativeElement.querySelector<HTMLElement>('#policy-policyNo')?.focus(),
      { injector: this.injector },
    );
  }

  /** The error replaces the hint in the same reserved line, so only one is described. */
  protected describedBy(name: FieldName, hint?: string): string | null {
    return this.errors()[name] ? this.errorId(name) : (hint ?? null);
  }

  protected errorId(name: FieldName): string {
    return `policy-${name}-error`;
  }

  private focusFirstError(): void {
    afterNextRender(
      () => this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      { injector: this.injector },
    );
  }
}
