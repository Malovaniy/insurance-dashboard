import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { provideAppDateFormat } from '../../../../core/config/date-format';
import { type LoadStatus } from '../../../../core/models/load-status.model';
import { type WorkItem } from '../../../../core/models/work-item.model';
import { DashboardFacade } from '../../data-access/dashboard-facade';
import { WorkQueue } from './work-queue';

const ITEMS = [
  {
    id: 1,
    queue: 'assigned',
    originator: 'Sam Masters',
    accountId: 101,
    account: 'NAMEX Tech Solutions',
    line: 'Cyber Liability',
    type: 'Underwriter Referral',
    status: 'New',
    priority: 'High',
    created: '2025-04-16',
    due: '2025-04-30',
  },
] as WorkItem[];

async function setup(status: LoadStatus = 'success', items: WorkItem[] = ITEMS) {
  const facade = {
    queue: signal('assigned'),
    queueTabs: signal([
      { id: 'assigned', label: 'Assigned to me', count: 1 },
      { id: 'pending', label: 'Pending review', count: 0 },
    ]),
    queueItems: signal(items),
    workQueueStatus: signal(status),
    selectQueue: vi.fn(),
    retryWorkQueue: vi.fn(),
  };
  await render(WorkQueue, {
    providers: [
      provideRouter([]),
      provideAppDateFormat(),
      { provide: DashboardFacade, useValue: facade },
    ],
  });
  return { facade, user: userEvent.setup() };
}

describe('WorkQueue', () => {
  it('shows the queue items with a link to the account', async () => {
    await setup();

    const panel = screen.getByRole('tabpanel', { name: 'Work items' });
    const link = within(panel).getByRole('link', { name: /NAMEX Tech Solutions/ });
    expect(link.getAttribute('href')).toBe('/accounts/101');
    expect(within(panel).getByText('04/16/2025')).toBeTruthy();
  });

  it('asks the facade to switch queues when a tab is picked', async () => {
    const { facade, user } = await setup();

    await user.click(screen.getByRole('tab', { name: /Pending review/ }));

    expect(facade.selectQueue).toHaveBeenCalledWith('pending');
  });

  it('offers a retry when the queue fails to load', async () => {
    const { facade, user } = await setup('error');

    await user.click(screen.getByRole('button', { name: /Retry|Try again/ }));

    expect(facade.retryWorkQueue).toHaveBeenCalledOnce();
  });
});
