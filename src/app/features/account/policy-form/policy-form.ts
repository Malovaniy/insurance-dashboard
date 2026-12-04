import { FormControl, FormGroup, Validators } from '@angular/forms';
import { type Observable } from 'rxjs';
import {
  type LineOfBusiness,
  LINES_OF_BUSINESS,
  type Policy,
  type PolicyDraft,
  type PolicyStatus,
} from '../../../core/models/policy.model';
import {
  normalizePolicyNumber,
  policyDates,
  policyNumberFormat,
  policyNumberUnique,
} from './policy-validators';

export const MONEY_FIELDS = [
  'expiringTech',
  'expiringPremium',
  'renewalToTech',
  'renewalTech',
  'renewalPremium',
] as const;
export type MoneyField = (typeof MONEY_FIELDS)[number];

export const LOSS_RATIO_MAX = 999;

const money = (value: number | null): FormControl<number | null> =>
  new FormControl(value, [Validators.required, Validators.min(0)]);

function isLineOfBusiness(value: string): value is LineOfBusiness {
  return (LINES_OF_BUSINESS as readonly string[]).includes(value);
}

/** Builds the typed policy form, prefilled from a draft (restored) or an existing policy. */
export function createPolicyForm(
  source: PolicyDraft | null,
  isUnique: (policyNo: string) => Observable<boolean>,
  originalPolicyNo?: string,
) {
  return new FormGroup(
    {
      policyNo: new FormControl(source?.policyNo ?? '', {
        nonNullable: true,
        validators: [Validators.required, policyNumberFormat],
        asyncValidators: [policyNumberUnique(isUnique, { initialValue: originalPolicyNo })],
      }),
      lob: new FormControl<LineOfBusiness | ''>(
        source && isLineOfBusiness(source.lob) ? source.lob : '',
        { nonNullable: true, validators: [Validators.required] },
      ),
      status: new FormControl<PolicyStatus>(source?.status ?? 'Pending', { nonNullable: true }),
      effective: new FormControl(source?.effective ?? '', { nonNullable: true }),
      expiration: new FormControl(source?.expiration ?? '', { nonNullable: true }),
      expiringTech: money(source?.expiringTech ?? null),
      expiringPremium: money(source?.expiringPremium ?? null),
      renewalToTech: money(source?.renewalToTech ?? null),
      renewalTech: money(source?.renewalTech ?? null),
      renewalPremium: money(source?.renewalPremium ?? null),
      lossRatio: new FormControl<number | null>(source?.lossRatio ?? null, [
        Validators.min(0),
        Validators.max(LOSS_RATIO_MAX),
      ]),
      excess: new FormControl(source?.excess ?? false, { nonNullable: true }),
    },
    { validators: [policyDates] },
  );
}

export type PolicyForm = ReturnType<typeof createPolicyForm>;
export type PolicyFormValue = ReturnType<PolicyForm['getRawValue']>;

export function toPolicyDraft(value: PolicyFormValue): PolicyDraft {
  return {
    policyNo: normalizePolicyNumber(value.policyNo),
    lob: value.lob,
    status: value.status,
    effective: value.effective || null,
    expiration: value.expiration || null,
    expiringTech: value.expiringTech ?? 0,
    expiringPremium: value.expiringPremium ?? 0,
    renewalToTech: value.renewalToTech ?? 0,
    renewalTech: value.renewalTech ?? 0,
    renewalPremium: value.renewalPremium ?? 0,
    lossRatio: value.lossRatio,
    excess: value.excess,
  };
}

export function toPolicyDraftFromPolicy(policy: Policy): PolicyDraft {
  return {
    policyNo: policy.policyNo,
    lob: policy.lob,
    status: policy.status,
    effective: policy.effective,
    expiration: policy.expiration,
    expiringTech: policy.expiringTech,
    expiringPremium: policy.expiringPremium,
    renewalToTech: policy.renewalToTech,
    renewalTech: policy.renewalTech,
    renewalPremium: policy.renewalPremium,
    lossRatio: policy.lossRatio,
    excess: policy.excess,
  };
}
