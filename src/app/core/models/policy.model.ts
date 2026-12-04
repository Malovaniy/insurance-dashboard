export const POLICY_STATUSES = ['Active', 'Pending', 'Expired'] as const;
export type PolicyStatus = (typeof POLICY_STATUSES)[number];

export const LINES_OF_BUSINESS = [
  'Marine Cargo',
  'General Liability',
  'Workers Comp',
  'Property',
  'Umbrella',
  'D&O Liability',
  'Cyber Liability',
  'Medical Malpractice',
  'Environmental Liability',
  'Product Liability',
] as const;
export type LineOfBusiness = (typeof LINES_OF_BUSINESS)[number];

export interface Policy {
  id: number;
  accountId: number;
  policyNo: string;
  lob: string;
  /** Current (renewal) premium. */
  premium: number;
  status: PolicyStatus;
  effective: string | null;
  expiration: string | null;
  expiringTech: number;
  expiringPremium: number;
  renewalToTech: number;
  renewalTech: number;
  renewalPremium: number;
  /** Percentage, `null` when there is no loss history yet. */
  lossRatio: number | null;
  /** Excess layers (e.g. Umbrella) are not counted in the exposure split. */
  excess: boolean;
}

/** Editable part of a policy, as produced by the policy form. */
export type PolicyDraft = Omit<Policy, 'id' | 'accountId' | 'premium'>;
