import { type AccountSortField } from './accounts-query';

/** Labels for sortable columns, shared by the table headers and the Sort menu. */
export const ACCOUNT_SORT_LABELS: Record<AccountSortField, string> = {
  name: 'Account name',
  line: 'Line',
  broker: 'Broker',
  renewalDate: 'Renewal date',
  premium: 'Premium',
  ratedPremium: 'Rated premium',
  lossRatio: 'Loss ratio',
  appetite: 'Appetite',
  status: 'Status',
  triage: 'Triage',
  winnabilityScore: 'Winnability',
};
