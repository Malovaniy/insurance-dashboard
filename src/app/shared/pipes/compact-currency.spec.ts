import { CompactCurrencyPipe, formatCompactCurrency } from './compact-currency';
import { formatSignedPercent } from './signed-percent';

describe('formatCompactCurrency', () => {
  it.each([
    [999, '$999'],
    [1_000, '$1K'],
    [875_000, '$875K'],
    [920_000, '$920K'],
    [2_300_000, '$2.3M'],
    [28_400_000, '$28.4M'],
    [42_000_000, '$42M'],
  ])('formats %d as %s', (value, expected) => {
    expect(formatCompactCurrency(value)).toBe(expected);
  });

  it('falls back for missing or invalid values', () => {
    expect(formatCompactCurrency(null)).toBe('—');
    expect(formatCompactCurrency(undefined, 'N/A')).toBe('N/A');
    expect(formatCompactCurrency(Number.NaN)).toBe('—');
  });

  it('is exposed as a pipe', () => {
    expect(new CompactCurrencyPipe().transform(1_700_000)).toBe('$1.7M');
  });
});

describe('formatSignedPercent', () => {
  it('adds an explicit sign except for zero', () => {
    expect(formatSignedPercent(28)).toBe('+28%');
    expect(formatSignedPercent(-24)).toBe('-24%');
    expect(formatSignedPercent(0)).toBe('0%');
    expect(formatSignedPercent(3.333, 1)).toBe('+3.3%');
    expect(formatSignedPercent(null)).toBe('N/A');
  });
});
