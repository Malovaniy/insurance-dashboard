import { type Account } from '../../../core/models/account.model';
import { type AccountGrouping } from './accounts-query';

export interface AccountGroup {
  /** Stable key for `@for` tracking; `null` label means "ungrouped". */
  key: string;
  label: string | null;
  accounts: Account[];
}

/** Groups the current page client-side, keeping the server's sort order inside each group. */
export function groupAccounts(accounts: Account[], grouping: AccountGrouping): AccountGroup[] {
  if (grouping === 'none') return [{ key: 'all', label: null, accounts }];

  const groups = new Map<string, Account[]>();
  for (const account of accounts) {
    const key = account[grouping];
    groups.set(key, [...(groups.get(key) ?? []), account]);
  }
  return [...groups].map(([key, items]) => ({ key, label: key, accounts: items }));
}
