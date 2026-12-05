import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { API_URL } from '../api/api-url';
import { SKIP_ERROR_TOAST } from '../api/http-context';
import { type Policy, type PolicyDraft } from '../models/policy.model';

@Injectable({ providedIn: 'root' })
export class PoliciesApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_URL);

  listByAccount(accountId: number): Observable<Policy[]> {
    return this.http.get<Policy[]>(`${this.baseUrl}/policies`, {
      params: { accountId, _sort: 'id', _order: 'asc' },
    });
  }

  create(accountId: number, draft: PolicyDraft): Observable<Policy> {
    return this.http.post<Policy>(`${this.baseUrl}/policies`, {
      ...draft,
      accountId,
      premium: draft.renewalPremium,
    });
  }

  update(id: number, draft: PolicyDraft): Observable<Policy> {
    return this.http.patch<Policy>(`${this.baseUrl}/policies/${id}`, {
      ...draft,
      premium: draft.renewalPremium,
    });
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/policies/${id}`);
  }

  /** Backs the async validator: is the policy number still free (ignoring `excludeId`)? */
  isPolicyNumberUnique(policyNo: string, excludeId?: number): Observable<boolean> {
    const params: Record<string, string | number> = { policyNo };
    if (excludeId !== undefined) params['excludeId'] = excludeId;
    return this.http
      .get<{ unique: boolean }>(`${this.baseUrl}/policies/check-unique`, {
        params,
        // A failed lookup must not interrupt typing; the validator treats it as "unknown".
        context: new HttpContext().set(SKIP_ERROR_TOAST, true),
      })
      .pipe(map(({ unique }) => unique));
  }
}
