import { type Message } from '../../../core/models/account-insights.model';
import { type Policy } from '../../../core/models/policy.model';
import { ALL, filterMessages, filterPolicies } from './list-filters';

const message = (id: number, status: Message['status'], author: string, subject: string): Message =>
  ({ id, status, author, subject, body: '' }) as Message;

const policy = (id: number, lob: string, status: Policy['status'], policyNo: string): Policy =>
  ({ id, lob, status, policyNo }) as Policy;

describe('list filters', () => {
  const messages = [
    message(1, 'responded', 'Joshua Dunmire', 'Fwd: New Submission'),
    message(2, 'new', 'Michael Roberts', 'Policy Renewal'),
    message(3, 'read', 'Isabel Kreller', 'New Business'),
    message(4, 'new', 'Sarah Chen', 'New Quote Request'),
  ];

  it('searches messages case-insensitively across subject and author', () => {
    const [group] = filterMessages(messages, { q: 'NEW b', status: ALL, group: 'none' });
    expect(group?.label).toBeNull();
    expect(group?.items.map((m) => m.id)).toEqual([3]);

    const [byAuthor] = filterMessages(messages, { q: 'sarah', status: ALL, group: 'none' });
    expect(byAuthor?.items.map((m) => m.id)).toEqual([4]);
  });

  it('groups messages by status in workflow order, keeping the original order inside', () => {
    const groups = filterMessages(messages, { q: '', status: ALL, group: 'status' });
    expect(groups.map((g) => [g.label, g.items.map((m) => m.id)])).toEqual([
      ['New', [2, 4]],
      ['Awaiting reply', [3]],
      ['Responded', [1]],
    ]);
  });

  it('filters policies by status and groups them by line', () => {
    const policies = [
      policy(1, 'Marine Cargo', 'Active', 'MC-2026-0212'),
      policy(2, 'Workers Comp', 'Pending', 'WC-2026-2371'),
      policy(3, 'Marine Cargo', 'Active', 'MC-2027-0001'),
    ];
    const groups = filterPolicies(policies, { q: '', status: 'Active', group: 'lob' });
    expect(groups).toEqual([
      { key: 'Marine Cargo', label: 'Marine Cargo', items: [policies[0], policies[2]] },
    ]);

    expect(
      filterPolicies(policies, { q: 'wc-2026', status: ALL, group: 'none' })[0]?.items,
    ).toEqual([policies[1]]);
  });
});
