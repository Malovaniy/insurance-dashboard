import { signal } from '@angular/core';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { type TabOption, TabGroup } from './tab-group';

const TABS: TabOption[] = [
  { id: 'assigned', label: 'Assigned to me', count: 12 },
  { id: 'pending', label: 'Pending Review', count: 8 },
  { id: 'referrals', label: 'Referrals', count: 3 },
];

async function setup() {
  const selected = signal('assigned');
  await render(
    `<app-tab-group [tabs]="tabs" [(selected)]="selected" ariaLabel="Work queue" panelId="panel" />`,
    { imports: [TabGroup], componentProperties: { tabs: TABS, selected } },
  );
  return { selected, user: userEvent.setup() };
}

describe('TabGroup', () => {
  it('renders an accessible tablist with counts and one selected tab', async () => {
    await setup();

    expect(screen.getByRole('tablist', { name: 'Work queue' })).toBeTruthy();
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((tab) => tab.textContent?.replace(/\s+/g, ' ').trim())).toEqual([
      'Assigned to me (12)',
      'Pending Review (8)',
      'Referrals (3)',
    ]);
    expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual([
      'true',
      'false',
      'false',
    ]);
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
  });

  it('selects a tab on click', async () => {
    const { selected, user } = await setup();

    await user.click(screen.getByRole('tab', { name: /Referrals/ }));

    expect(selected()).toBe('referrals');
    expect(screen.getByRole('tab', { name: /Referrals/ }).getAttribute('aria-selected')).toBe(
      'true',
    );
  });

  it('moves focus and selection with arrow, Home and End keys', async () => {
    const { selected, user } = await setup();
    await user.click(screen.getByRole('tab', { name: /Assigned/ }));

    await user.keyboard('{ArrowRight}');
    expect(selected()).toBe('pending');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: /Pending/ }));

    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(selected()).toBe('referrals');

    await user.keyboard('{Home}');
    expect(selected()).toBe('assigned');

    await user.keyboard('{End}');
    expect(selected()).toBe('referrals');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: /Referrals/ }));
  });
});
