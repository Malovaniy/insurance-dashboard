import { type Policy } from '../../../core/models/policy.model';

export interface PolicyTotals {
  count: number;
  expiringTech: number;
  expiringPremium: number;
  renewalToTech: number;
  renewalTech: number;
  renewalPremium: number;
  /** Premium-weighted rate change of renewing policies, in percent. */
  rateChange: number | null;
  /** Premium-weighted loss ratio of policies with loss history, in percent. */
  lossRatio: number | null;
}

export interface ExposureShare {
  lob: string;
  premium: number;
  /** Share of the primary (non-excess) premium, in percent with one decimal. */
  percent: number;
}

/** Renewal vs expiring premium in percent; `null` for new business (nothing expiring). */
export function rateChange(
  policy: Pick<Policy, 'expiringPremium' | 'renewalPremium'>,
): number | null {
  if (policy.expiringPremium <= 0) return null;
  return round1((policy.renewalPremium / policy.expiringPremium - 1) * 100);
}

export function policyTotals(policies: readonly Policy[]): PolicyTotals {
  const sum = (pick: (p: Policy) => number): number =>
    policies.reduce((total, policy) => total + pick(policy), 0);

  const renewing = policies.filter((p) => p.expiringPremium > 0);
  const renewingExpiring = renewing.reduce((t, p) => t + p.expiringPremium, 0);
  const renewingRenewal = renewing.reduce((t, p) => t + p.renewalPremium, 0);

  const withLosses = policies.filter(
    (p): p is Policy & { lossRatio: number } => p.lossRatio !== null,
  );
  const lossWeight = withLosses.reduce((t, p) => t + p.renewalPremium, 0);

  return {
    count: policies.length,
    expiringTech: sum((p) => p.expiringTech),
    expiringPremium: sum((p) => p.expiringPremium),
    renewalToTech: sum((p) => p.renewalToTech),
    renewalTech: sum((p) => p.renewalTech),
    renewalPremium: sum((p) => p.renewalPremium),
    rateChange:
      renewingExpiring > 0 ? round1((renewingRenewal / renewingExpiring - 1) * 100) : null,
    lossRatio:
      lossWeight > 0
        ? round1(withLosses.reduce((t, p) => t + p.lossRatio * p.renewalPremium, 0) / lossWeight)
        : null,
  };
}

/** Premium split by line of business, excluding excess layers, largest first. */
export function exposureDistribution(policies: readonly Policy[]): ExposureShare[] {
  const byLine = new Map<string, number>();
  for (const policy of policies) {
    if (policy.excess) continue;
    byLine.set(policy.lob, (byLine.get(policy.lob) ?? 0) + policy.renewalPremium);
  }
  const total = [...byLine.values()].reduce((t, premium) => t + premium, 0);
  if (total <= 0) return [];

  return [...byLine]
    .map(([lob, premium]) => ({ lob, premium, percent: round1((premium / total) * 100) }))
    .sort((a, b) => b.premium - a.premium);
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}
