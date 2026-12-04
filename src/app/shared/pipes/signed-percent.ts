import { Pipe, type PipeTransform } from '@angular/core';

/** Formats a percentage with an explicit sign: 28 → "+28%", -5 → "-5%", 0 → "0%". */
export function formatSignedPercent(
  value: number | null | undefined,
  fractionDigits = 0,
  fallback = 'N/A',
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return fallback;
  return `${new Intl.NumberFormat('en-US', {
    signDisplay: 'exceptZero',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value)}%`;
}

@Pipe({ name: 'signedPercent' })
export class SignedPercentPipe implements PipeTransform {
  transform(value: number | null | undefined, fractionDigits = 0, fallback = 'N/A'): string {
    return formatSignedPercent(value, fractionDigits, fallback);
  }
}
