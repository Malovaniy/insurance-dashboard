import { type ParamMap, type Params } from '@angular/router';
import { type AccountListCriteria } from '../../../core/data/accounts-api';
import {
  ACCOUNT_STATUSES,
  type AccountStatus,
  APPETITES,
  type Appetite,
} from '../../../core/models/account.model';
import { WORK_QUEUES, type WorkQueueId } from '../../../core/models/work-item.model';

export const ACCOUNT_SORT_FIELDS = [
  'name',
  'line',
  'broker',
  'renewalDate',
  'premium',
  'ratedPremium',
  'lossRatio',
  'appetite',
  'status',
  'triage',
  'winnabilityScore',
] as const;
export type AccountSortField = (typeof ACCOUNT_SORT_FIELDS)[number];

export const SORT_DIRECTIONS = ['asc', 'desc'] as const;
export type SortDirection = (typeof SORT_DIRECTIONS)[number];

export const ACCOUNT_GROUPINGS = ['none', 'status', 'appetite'] as const;
export type AccountGrouping = (typeof ACCOUNT_GROUPINGS)[number];

export const PAGE_SIZES = [5, 10, 20] as const;
export type PageSize = (typeof PAGE_SIZES)[number];

/** Everything that defines the "My accounts" view. Serialised into the URL. */
export interface AccountsQuery {
  q: string;
  status: AccountStatus[];
  appetite: Appetite[];
  sort: AccountSortField | null;
  dir: SortDirection;
  page: number;
  size: PageSize;
  group: AccountGrouping;
}

export const DEFAULT_ACCOUNTS_QUERY: AccountsQuery = {
  q: '',
  status: [],
  appetite: [],
  sort: null,
  dir: 'asc',
  page: 1,
  size: 10,
  group: 'none',
};

export const DEFAULT_QUEUE: WorkQueueId = 'assigned';

/** Query-param names; short and stable because they are part of shareable URLs. */
const PARAM = {
  q: 'q',
  status: 'status',
  appetite: 'appetite',
  sort: 'sort',
  dir: 'dir',
  page: 'page',
  size: 'size',
  group: 'group',
  queue: 'queue',
} as const;

/** Parses the URL into a valid query; unknown or malformed values fall back to defaults. */
export function parseAccountsQuery(params: ParamMap): AccountsQuery {
  const page = Number.parseInt(params.get(PARAM.page) ?? '', 10);
  const size = Number.parseInt(params.get(PARAM.size) ?? '', 10);
  const sort = oneOf(params.get(PARAM.sort), ACCOUNT_SORT_FIELDS);

  return {
    q: (params.get(PARAM.q) ?? '').trim(),
    status: unique(params.getAll(PARAM.status).filter(isOneOf(ACCOUNT_STATUSES))),
    appetite: unique(params.getAll(PARAM.appetite).filter(isOneOf(APPETITES))),
    sort,
    dir: sort ? (oneOf(params.get(PARAM.dir), SORT_DIRECTIONS) ?? 'asc') : 'asc',
    page: Number.isInteger(page) && page > 0 ? page : DEFAULT_ACCOUNTS_QUERY.page,
    size: oneOf(size, PAGE_SIZES) ?? DEFAULT_ACCOUNTS_QUERY.size,
    group: oneOf(params.get(PARAM.group), ACCOUNT_GROUPINGS) ?? DEFAULT_ACCOUNTS_QUERY.group,
  };
}

export function parseQueue(params: ParamMap): WorkQueueId {
  return oneOf(params.get(PARAM.queue), WORK_QUEUES) ?? DEFAULT_QUEUE;
}

/**
 * Serialises a query for `router.navigate(..., { queryParamsHandling: 'merge' })`.
 * Default values become `null` so they are removed and URLs stay short.
 */
export function toQueryParams(query: AccountsQuery): Params {
  const d = DEFAULT_ACCOUNTS_QUERY;
  return {
    [PARAM.q]: query.q || null,
    [PARAM.status]: query.status.length ? query.status : null,
    [PARAM.appetite]: query.appetite.length ? query.appetite : null,
    [PARAM.sort]: query.sort,
    [PARAM.dir]: query.sort && query.dir !== d.dir ? query.dir : null,
    [PARAM.page]: query.page !== d.page ? query.page : null,
    [PARAM.size]: query.size !== d.size ? query.size : null,
    [PARAM.group]: query.group !== d.group ? query.group : null,
  };
}

export function queueParam(queue: WorkQueueId): Params {
  return { [PARAM.queue]: queue === DEFAULT_QUEUE ? null : queue };
}

/** Criteria sent to the API (grouping is a purely client-side presentation concern). */
export function toListCriteria(query: AccountsQuery): AccountListCriteria {
  const { q, status, appetite, sort, dir, page, size } = query;
  return { q, status, appetite, sort, dir, page, size };
}

export function queriesEqual(a: AccountsQuery, b: AccountsQuery): boolean {
  return (
    a.q === b.q &&
    a.sort === b.sort &&
    a.dir === b.dir &&
    a.page === b.page &&
    a.size === b.size &&
    a.group === b.group &&
    sameMembers(a.status, b.status) &&
    sameMembers(a.appetite, b.appetite)
  );
}

export function activeFilterCount(query: AccountsQuery): number {
  return query.status.length + query.appetite.length;
}

function oneOf<T extends string | number>(value: unknown, allowed: readonly T[]): T | null {
  return (allowed as readonly unknown[]).includes(value) ? (value as T) : null;
}

function isOneOf<T extends string>(allowed: readonly T[]) {
  return (value: string): value is T => (allowed as readonly string[]).includes(value);
}

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

function sameMembers<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((value) => b.includes(value));
}
