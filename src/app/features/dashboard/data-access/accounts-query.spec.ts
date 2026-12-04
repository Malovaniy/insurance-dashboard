import { convertToParamMap } from '@angular/router';
import {
  DEFAULT_ACCOUNTS_QUERY,
  parseAccountsQuery,
  parseQueue,
  queriesEqual,
  toQueryParams,
} from './accounts-query';

describe('accounts query <-> URL mapping', () => {
  it('uses defaults for an empty URL', () => {
    expect(parseAccountsQuery(convertToParamMap({}))).toEqual(DEFAULT_ACCOUNTS_QUERY);
    expect(parseQueue(convertToParamMap({}))).toBe('assigned');
  });

  it('parses a fully specified URL', () => {
    const query = parseAccountsQuery(
      convertToParamMap({
        q: ' maritime ',
        status: ['Active', 'Under review'],
        appetite: 'High',
        sort: 'renewalDate',
        dir: 'desc',
        page: '3',
        size: '5',
        group: 'status',
      }),
    );

    expect(query).toEqual({
      q: 'maritime',
      status: ['Active', 'Under review'],
      appetite: ['High'],
      sort: 'renewalDate',
      dir: 'desc',
      page: 3,
      size: 5,
      group: 'status',
    });
  });

  it('falls back to defaults for invalid values instead of breaking the page', () => {
    const query = parseAccountsQuery(
      convertToParamMap({
        status: ['Active', 'Deleted', 'Active'],
        appetite: 'Huge',
        sort: 'password',
        dir: 'sideways',
        page: '-1',
        size: '1000',
        group: 'everything',
      }),
    );

    expect(query).toEqual({ ...DEFAULT_ACCOUNTS_QUERY, status: ['Active'] });
    expect(parseQueue(convertToParamMap({ queue: 'spam' }))).toBe('assigned');
  });

  it('omits default values from the URL and round-trips the rest', () => {
    expect(Object.values(toQueryParams(DEFAULT_ACCOUNTS_QUERY)).every((v) => v === null)).toBe(
      true,
    );

    const query = {
      ...DEFAULT_ACCOUNTS_QUERY,
      q: 'acme',
      appetite: ['Cautious' as const],
      sort: 'premium' as const,
      dir: 'desc' as const,
      page: 2,
    };
    const params = Object.fromEntries(
      Object.entries(toQueryParams(query)).filter(([, value]) => value !== null),
    );

    expect(params).toEqual({
      q: 'acme',
      appetite: ['Cautious'],
      sort: 'premium',
      dir: 'desc',
      page: 2,
    });
    expect(queriesEqual(parseAccountsQuery(convertToParamMap(params)), query)).toBe(true);
  });

  it('treats filter order as irrelevant when comparing queries', () => {
    const a = { ...DEFAULT_ACCOUNTS_QUERY, status: ['Active' as const, 'Prospect' as const] };
    const b = { ...DEFAULT_ACCOUNTS_QUERY, status: ['Prospect' as const, 'Active' as const] };

    expect(queriesEqual(a, b)).toBe(true);
    expect(queriesEqual(a, { ...b, page: 2 })).toBe(false);
  });
});
