import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { type Observable, shareReplay } from 'rxjs';
import { API_URL } from '../api/api-url';
import { type NewsItem, type PortfolioGoals } from '../models/market.model';

/**
 * Slow-changing reference data. Responses are cached for the app session with
 * `shareReplay`, so revisiting the dashboard (or several consumers) reuses one
 * request. A failed request is not cached: shareReplay resets on error.
 */
@Injectable({ providedIn: 'root' })
export class MarketApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_URL);

  private readonly news$ = this.http
    .get<NewsItem[]>(`${this.baseUrl}/news`, { params: { _sort: 'publishedAt', _order: 'desc' } })
    .pipe(shareReplay({ bufferSize: 1, refCount: false }));

  private readonly goals$ = this.http
    .get<PortfolioGoals>(`${this.baseUrl}/portfolioGoals`)
    .pipe(shareReplay({ bufferSize: 1, refCount: false }));

  news(): Observable<NewsItem[]> {
    return this.news$;
  }

  portfolioGoals(): Observable<PortfolioGoals> {
    return this.goals$;
  }
}
