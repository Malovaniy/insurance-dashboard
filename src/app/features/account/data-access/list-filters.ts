import { type Message, type MessageStatus } from '../../../core/models/account-insights.model';
import { type Policy, type PolicyStatus } from '../../../core/models/policy.model';

export const ALL = 'all';

export interface ListGroup<T> {
  key: string;
  /** `null` for the single, unlabelled group when grouping is off. */
  label: string | null;
  items: T[];
}

function matches(query: string, ...fields: string[]): boolean {
  const needle = query.trim().toLowerCase();
  return !needle || fields.some((field) => field.toLowerCase().includes(needle));
}

function groupBy<T>(
  items: readonly T[],
  keyOf: ((item: T) => string) | null,
  order: readonly string[] = [],
): ListGroup<T>[] {
  if (!keyOf) return [{ key: ALL, label: null, items: [...items] }];
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  const rank = (key: string): number => {
    const index = order.indexOf(key);
    return index === -1 ? order.length : index;
  };
  return [...groups.entries()]
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([key, groupItems]) => ({ key, label: key, items: groupItems }));
}

// Messages ----------------------------------------------------------------

export const MESSAGE_STATUS_LABELS: Record<MessageStatus, string> = {
  new: 'New',
  read: 'Awaiting reply',
  responded: 'Responded',
};

export type MessageGrouping = 'none' | 'status' | 'author';

export interface MessageCriteria {
  q: string;
  status: MessageStatus | typeof ALL;
  group: MessageGrouping;
}

export function filterMessages(
  messages: readonly Message[],
  { q, status, group }: MessageCriteria,
): ListGroup<Message>[] {
  const visible = messages.filter(
    (message) =>
      (status === ALL || message.status === status) &&
      matches(q, message.subject, message.author, message.body),
  );
  const keyOf =
    group === 'status'
      ? (message: Message) => MESSAGE_STATUS_LABELS[message.status]
      : group === 'author'
        ? (message: Message) => message.author
        : null;
  return groupBy(visible, keyOf, Object.values(MESSAGE_STATUS_LABELS));
}

// Policies ----------------------------------------------------------------

export type PolicyGrouping = 'none' | 'status' | 'lob';

export interface PolicyCriteria {
  q: string;
  status: PolicyStatus | typeof ALL;
  group: PolicyGrouping;
}

export function filterPolicies(
  policies: readonly Policy[],
  { q, status, group }: PolicyCriteria,
): ListGroup<Policy>[] {
  const visible = policies.filter(
    (policy) =>
      (status === ALL || policy.status === status) && matches(q, policy.lob, policy.policyNo),
  );
  const keyOf =
    group === 'status'
      ? (policy: Policy) => policy.status
      : group === 'lob'
        ? (policy: Policy) => policy.lob
        : null;
  return groupBy(visible, keyOf, ['Active', 'Pending', 'Expired']);
}
