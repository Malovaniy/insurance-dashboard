export const ACCOUNT_STATUSES = ['Active', 'Under review', 'Prospect'] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const APPETITES = ['High', 'Medium', 'Cautious'] as const;
export type Appetite = (typeof APPETITES)[number];

export const ACCOUNT_STAGES = ['submitted', 'review', 'quote', 'bind', 'issue', 'renew'] as const;
export type AccountStage = (typeof ACCOUNT_STAGES)[number];

export interface Account {
  id: number;
  name: string;
  type: string;
  segment: string;
  line: string;
  broker: string;
  owner: string;
  underwriter: string;
  renewalDate: string;
  premium: number;
  ratedPremium: number;
  /** Percentage, 0–100. */
  lossRatio: number;
  appetite: Appetite;
  status: AccountStatus;
  triage: number;
  /** 0–100 score; label is derived on the client. */
  winnabilityScore: number;
  accountNo: string;
  address: { street: string; city: string };
  stage: AccountStage;
}
