import {
  type AbstractControl,
  type AsyncValidatorFn,
  type ValidationErrors,
  type ValidatorFn,
} from '@angular/forms';
import { catchError, map, type Observable, of, switchMap, timer } from 'rxjs';
import { type PolicyStatus } from '../../../core/models/policy.model';

/** Two to four letters, the year and a sequence: `MC-2026-0212`. `FAIL-` is the demo prefix. */
export const POLICY_NUMBER_PATTERN = /^[A-Z]{2,4}-\d{4}-\d{4}$/;
export const POLICY_NUMBER_EXAMPLE = 'MC-2026-0212';
export const UNIQUE_CHECK_DEBOUNCE_MS = 400;

export function normalizePolicyNumber(value: string): string {
  return value.trim().toUpperCase();
}

/** Format check that ignores case and surrounding spaces (the value is normalized on save). */
export const policyNumberFormat: ValidatorFn = (control: AbstractControl<string>) => {
  const value = normalizePolicyNumber(control.value);
  return !value || POLICY_NUMBER_PATTERN.test(value) ? null : { policyNumberFormat: true };
};

/**
 * Asks the server whether the number is free. The RxJS timer debounces typing:
 * Angular unsubscribes from the previous validation on every change, so only the
 * last value that stays put for `debounceMs` reaches the API. Lookup failures do
 * not block the form; the server still has the final word on save.
 */
export function policyNumberUnique(
  isUnique: (policyNo: string) => Observable<boolean>,
  options: { initialValue?: string; debounceMs?: number } = {},
): AsyncValidatorFn {
  const initial = normalizePolicyNumber(options.initialValue ?? '');
  const debounceMs = options.debounceMs ?? UNIQUE_CHECK_DEBOUNCE_MS;

  return (control: AbstractControl<string>): Observable<ValidationErrors | null> => {
    const value = normalizePolicyNumber(control.value);
    if (!POLICY_NUMBER_PATTERN.test(value) || value === initial) return of(null);

    return timer(debounceMs).pipe(
      switchMap(() => isUnique(value)),
      map((unique) => (unique ? null : { policyNumberTaken: true })),
      catchError(() => of(null)),
    );
  };
}

interface PolicyDatesValue {
  status: PolicyStatus;
  effective: string;
  expiration: string;
}

/**
 * Cross-field rule: bound and expired policies need both dates, and a policy
 * must expire after it takes effect. Pending quotes may leave dates empty.
 */
export const policyDates: ValidatorFn = (group: AbstractControl<PolicyDatesValue>) => {
  const { status, effective, expiration } = group.value;
  const errors: ValidationErrors = {};

  if (status !== 'Pending') {
    if (!effective) errors['effectiveRequired'] = true;
    if (!expiration) errors['expirationRequired'] = true;
  }
  // ISO dates (yyyy-MM-dd) compare correctly as strings.
  if (effective && expiration && expiration <= effective) errors['dateOrder'] = true;

  return Object.keys(errors).length ? errors : null;
};
