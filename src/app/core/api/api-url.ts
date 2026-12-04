import { InjectionToken } from '@angular/core';

/** Base URL of the REST API. Same-origin in every environment (dev proxy / Vercel function). */
export const API_URL = new InjectionToken<string>('API_URL', {
  providedIn: 'root',
  factory: () => '/api',
});
