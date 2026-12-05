import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { provideAppDateFormat } from '../../../../core/config/date-format';
import { type LoadStatus } from '../../../../core/models/load-status.model';
import { type Policy } from '../../../../core/models/policy.model';
import { AccountFacade } from '../../data-access/account-facade';
import { PoliciesTable } from './policies-table';

const base = {
  accountId: 103,
  effective: '2026-06-30',
  expiration: '2027-06-30',
  lossRatio: 20,
  excess: false,
};

const POLICIES: Policy[] = [
  {
    ...base,
    id: 5001,
    policyNo: 'MC-2026-0212',
    lob: 'Marine Cargo',
    status: 'Active',
    premium: 625_000,
    expiringTech: 587_500,
    expiringPremium: 605_000,
    renewalToTech: 610_000,
    renewalTech: 620_000,
    renewalPremium: 625_000,
  },
  {
    ...base,
    id: 5002,
    policyNo: 'WC-2026-2371',
    lob: 'Workers Comp',
    status: 'Pending',
    effective: null,
    expiration: null,
    lossRatio: null,
    premium: 75_000,
    expiringTech: 0,
    expiringPremium: 0,
    renewalToTech: 73_500,
    renewalTech: 75_000,
    renewalPremium: 75_000,
  },
];

async function setup(canEdit = true) {
  const deletePolicy = vi.fn();
  const facade = {
    account: signal({ id: 103, name: 'Maritime Logistics Corp' }),
    policies: signal(POLICIES),
    policiesStatus: signal<LoadStatus>('success'),
    canEdit: signal(canEdit),
    retryPolicies: vi.fn(),
    deletePolicy,
  };
  await render(PoliciesTable, {
    providers: [
      provideRouter([]),
      provideAppDateFormat(),
      { provide: AccountFacade, useValue: facade },
    ],
  });
  return { deletePolicy, user: userEvent.setup() };
}

const bodyRows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1, -1);
const totalLabel = () => screen.getByRole('rowheader', { name: /Total/ }).textContent?.trim();

describe('PoliciesTable', () => {
  it('lists the policies with a totals row', async () => {
    await setup();

    expect(bodyRows()).toHaveLength(2);
    expect(totalLabel()).toBe('Total (2)');
    const marine = within(bodyRows()[0]!);
    expect(marine.getByText('Marine Cargo')).toBeTruthy();
    expect(marine.getByText('$625,000')).toBeTruthy();
    expect(marine.getByText('06/30/2026')).toBeTruthy();
  });

  it('filters by search and keeps the totals in step', async () => {
    const { user } = await setup();

    await user.type(screen.getByRole('searchbox', { name: 'Search policies' }), 'workers');

    expect(bodyRows()).toHaveLength(1);
    expect(totalLabel()).toBe('Total (1)');
  });

  it('marks a clicked row as active, and moves it with the keyboard', async () => {
    const { user } = await setup();
    const [first, second] = bodyRows();

    await user.click(within(first!).getByText('Marine Cargo'));
    expect(first!.getAttribute('aria-current')).toBe('true');

    second!.focus();
    await user.keyboard('{Enter}');
    expect(second!.getAttribute('aria-current')).toBe('true');
    expect(first!.hasAttribute('aria-current')).toBe(false);
  });

  it('offers Edit policy for the picked row only', async () => {
    const { user } = await setup();
    expect(screen.queryByRole('link', { name: /^Edit policy/ })).toBeNull();

    await user.click(within(bodyRows()[1]!).getByText('Workers Comp'));
    const edit = screen.getByRole('link', { name: 'Edit policy Workers Comp WC-2026-2371' });
    expect(edit.getAttribute('href')).toBe('/policies/5002/edit');

    await user.click(within(bodyRows()[1]!).getByText('Workers Comp'));
    expect(screen.queryByRole('link', { name: /^Edit policy/ })).toBeNull();
  });

  it('deletes a policy only after confirmation', async () => {
    const { user, deletePolicy } = await setup();

    await user.click(screen.getByRole('button', { name: 'Actions for Marine Cargo MC-2026-0212' }));
    await user.click(await screen.findByRole('menuitem', { name: /Delete policy/ }));
    const confirm = await screen.findByRole('alertdialog', { name: 'Delete policy?' });
    await user.click(within(confirm).getByRole('button', { name: 'Cancel' }));
    expect(deletePolicy).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Actions for Marine Cargo MC-2026-0212' }));
    await user.click(await screen.findByRole('menuitem', { name: /Delete policy/ }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Delete policy',
      }),
    );
    expect(deletePolicy).toHaveBeenCalledWith(5001);
  });

  it('hides row actions from viewers', async () => {
    await setup(false);

    expect(screen.queryByRole('button', { name: /Actions for/ })).toBeNull();
    expect(screen.queryByRole('link', { name: /Add policy/ })).toBeNull();
  });
});
