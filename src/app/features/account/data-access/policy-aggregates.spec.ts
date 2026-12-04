import { type Policy } from '../../../core/models/policy.model';
import { exposureDistribution, policyTotals, rateChange } from './policy-aggregates';

/** The Maritime Logistics Corp policies from the design. */
const POLICIES = [
  ['Marine Cargo', 587_500, 605_000, 610_000, 620_000, 625_000, 22, false],
  ['General Liability', 160_000, 165_000, 170_000, 172_500, 175_000, 55, false],
  ['Workers Comp', 0, 0, 73_500, 75_000, 75_000, null, false],
  ['Umbrella', 245_000, 250_000, 267_500, 270_000, 275_000, 78, true],
].map(
  (
    [
      lob,
      expiringTech,
      expiringPremium,
      renewalToTech,
      renewalTech,
      renewalPremium,
      lossRatio,
      excess,
    ],
    i,
  ) =>
    ({
      id: i + 1,
      lob,
      expiringTech,
      expiringPremium,
      renewalToTech,
      renewalTech,
      renewalPremium,
      lossRatio,
      excess,
    }) as Policy,
);

describe('policy aggregates', () => {
  it('computes the rate change per policy as in the design', () => {
    expect(POLICIES.map(rateChange)).toEqual([3.3, 6.1, null, 10]);
  });

  it('sums the policies table totals row', () => {
    const totals = policyTotals(POLICIES);

    expect(totals).toMatchObject({
      count: 4,
      expiringTech: 992_500,
      expiringPremium: 1_020_000,
      renewalToTech: 1_121_000,
      renewalTech: 1_137_500,
      renewalPremium: 1_150_000,
    });
    // (625k + 175k + 275k) / (605k + 165k + 250k) - 1, new business excluded.
    expect(totals.rateChange).toBe(5.4);
    // Premium-weighted, policies without loss history excluded.
    expect(totals.lossRatio).toBe(41.7);
  });

  it('splits exposure across primary lines like the Performance Metrics card', () => {
    expect(exposureDistribution(POLICIES).map(({ lob, percent }) => [lob, percent])).toEqual([
      ['Marine Cargo', 71.4],
      ['General Liability', 20],
      ['Workers Comp', 8.6],
    ]);
  });

  it('handles an account without policies', () => {
    expect(policyTotals([])).toMatchObject({ count: 0, rateChange: null, lossRatio: null });
    expect(exposureDistribution([])).toEqual([]);
  });
});
