import { Pipe, type PipeTransform } from '@angular/core';

const compactUsd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

/** Formats amounts the way the designs do: 2300000 → "$2.3M", 875000 → "$875K". */
export function formatCompactCurrency(value: number | null | undefined, fallback = '—'): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return fallback;
  return compactUsd.format(value);
}

@Pipe({ name: 'compactCurrency' })
export class CompactCurrencyPipe implements PipeTransform {
  transform(value: number | null | undefined, fallback = '—'): string {
    return formatCompactCurrency(value, fallback);
  }
}
