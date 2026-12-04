import { DATE_PIPE_DEFAULT_OPTIONS } from '@angular/common';
import { type Provider } from '@angular/core';

/** Dates are displayed as in the designs: 04/16/2025. */
export const APP_DATE_FORMAT = 'MM/dd/yyyy';

export function provideAppDateFormat(): Provider {
  return { provide: DATE_PIPE_DEFAULT_OPTIONS, useValue: { dateFormat: APP_DATE_FORMAT } };
}
