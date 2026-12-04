import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, type Observable, shareReplay, tap } from 'rxjs';
import { API_URL } from '../api/api-url';
import { SKIP_ERROR_TOAST } from '../api/http-context';
import { type Account, type AccountStatus, type Appetite } from '../models/account.model';
import { type Page } from '../models/page.model';

/** Server-side list criteria (mapped onto json-server query conventions). */
export interface AccountListCriteria {
  q: string;
  status: readonly AccountStatus[];
  appetite: readonly Appetite[];
  sort: keyof Account | null;
  dir: 'asc' | 'desc';
  page: number;
  size: number;
}

@Injectable({ providedIn: 'root' })
export class AccountsApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_URL);
  private readonly detailCache = new Map<number, Observable<Account>>();

  list(criteria: AccountListCriteria): Observable<Page<Account>> {
    let params = new HttpParams().set('_page', criteria.page).set('_limit', criteria.size);
    if (criteria.q) params = params.set('q', criteria.q);
    if (criteria.sort) params = params.set('_sort', criteria.sort).set('_order', criteria.dir);
    criteria.status.forEach((status) => (params = params.append('status', status)));
    criteria.appetite.forEach((appetite) => (params = params.append('appetite', appetite)));

    return this.http
      .get<Account[]>(`${this.baseUrl}/accounts`, { params, observe: 'response' })
      .pipe(
        map((response) => {
          const items = response.body ?? [];
          const total = Number(response.headers.get('X-Total-Count') ?? items.length);
          return { items, total: Number.isFinite(total) ? total : items.length };
        }),
      );
  }

  /**
   * Account details are requested by both the route resolver and the title
   * resolver; the per-id `shareReplay` cache dedupes them into one request and
   * serves repeat visits instantly. Failed lookups are evicted.
   */
  getById(id: number): Observable<Account> {
    let request = this.detailCache.get(id);
    if (!request) {
      request = this.http
        .get<Account>(`${this.baseUrl}/accounts/${id}`, {
          // Callers decide how to present a missing account (redirect + own message).
          context: new HttpContext().set(SKIP_ERROR_TOAST, true),
        })
        .pipe(
          tap({ error: () => this.detailCache.delete(id) }),
          shareReplay({ bufferSize: 1, refCount: false }),
        );
      this.detailCache.set(id, request);
    }
    return request;
  }
}
