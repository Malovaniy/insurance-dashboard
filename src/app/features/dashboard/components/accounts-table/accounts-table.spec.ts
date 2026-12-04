import { provideRouter } from '@angular/router';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { provideAppDateFormat } from '../../../../core/config/date-format';
import { type Account } from '../../../../core/models/account.model';
import { groupAccounts } from '../../data-access/account-groups';
import { AccountsTable } from './accounts-table';

const ACCOUNTS = [
  {
    id: 101,
    name: 'NAMEX Tech Solutions',
    type: 'Large Enterprise',
    line: 'D&O Liability',
    broker: 'Willis Towers',
    renewalDate: '2025-04-16',
    premium: 2_300_000,
    ratedPremium: 2_800_000,
    lossRatio: 32,
    appetite: 'High',
    status: 'Active',
    triage: 180,
    winnabilityScore: 88,
  },
  {
    id: 104,
    name: 'GreenField Energy Ltd',
    type: 'Energy Sector',
    line: 'Environmental Liability',
    broker: 'Aon Risk',
    renewalDate: '2025-07-22',
    premium: 1_200_000,
    ratedPremium: 1_400_000,
    lossRatio: 67,
    appetite: 'Cautious',
    status: 'Under review',
    triage: 158,
    winnabilityScore: 55,
  },
] as Account[];

async function setup(
  inputs: Partial<{ sort: 'premium' | null; dir: 'asc' | 'desc'; group: 'none' | 'status' }> = {},
) {
  const sortBy = vi.fn();
  await render(AccountsTable, {
    inputs: {
      groups: groupAccounts(ACCOUNTS, inputs.group ?? 'none'),
      sort: inputs.sort ?? null,
      dir: inputs.dir ?? 'asc',
    },
    on: { sortBy },
    providers: [provideRouter([]), provideAppDateFormat()],
  });
  return { sortBy };
}

describe('AccountsTable', () => {
  it('renders formatted rows with links to the account page', async () => {
    await setup();

    const row = screen.getByRole('link', { name: /NAMEX Tech Solutions/ }).closest('tr');
    expect(row).toBeTruthy();
    const cells = within(row as HTMLElement);
    expect(cells.getByText('$2.3M')).toBeTruthy();
    expect(cells.getByText('04/16/2025')).toBeTruthy();
    expect(cells.getByText('32%')).toBeTruthy();
    expect(cells.getByRole('img', { name: 'Winnability Very Strong, score 88%' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /NAMEX/ }).getAttribute('href')).toBe('/accounts/101');
  });

  it('emits the column to sort by when a header is activated', async () => {
    const { sortBy } = await setup();

    await userEvent.click(screen.getByRole('button', { name: 'Renewal date' }));

    expect(sortBy).toHaveBeenCalledWith('renewalDate');
  });

  it('exposes the current sort through aria-sort', async () => {
    await setup({ sort: 'premium', dir: 'desc' });

    const header = screen.getByRole('columnheader', { name: /^Premium/ });
    expect(header.getAttribute('aria-sort')).toBe('descending');
    expect(screen.getByRole('columnheader', { name: /Broker/ }).hasAttribute('aria-sort')).toBe(
      false,
    );
  });

  it('renders group headers when grouping is active', async () => {
    await setup({ group: 'status' });

    expect(screen.getAllByRole('rowheader').map((cell) => cell.textContent?.trim())).toEqual([
      'Active · 1',
      'Under review · 1',
    ]);
  });
});
