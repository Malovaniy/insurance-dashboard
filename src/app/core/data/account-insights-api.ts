import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, type Observable } from 'rxjs';
import { API_URL } from '../api/api-url';
import {
  type AccountInsights,
  type AttentionItem,
  type Compliance,
  type Message,
  type MessageReply,
  type Performance,
  type Recommendation,
  type Winnability,
} from '../models/account-insights.model';

@Injectable({ providedIn: 'root' })
export class AccountInsightsApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_URL);

  /** Fires the independent requests in parallel and completes when all have answered. */
  insights(accountId: number): Observable<AccountInsights> {
    return forkJoin({
      performance: this.http.get<Performance>(`${this.baseUrl}/performance/${accountId}`),
      winnability: this.http.get<Winnability>(`${this.baseUrl}/winnability/${accountId}`),
      compliance: this.http.get<Compliance>(`${this.baseUrl}/compliance/${accountId}`),
      attention: this.http.get<AttentionItem[]>(`${this.baseUrl}/attention`, {
        params: { accountId },
      }),
      recommendations: this.http.get<Recommendation[]>(`${this.baseUrl}/recommendations`, {
        params: { accountId },
      }),
    });
  }

  messages(accountId: number): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.baseUrl}/messages`, {
      params: { accountId, _sort: 'sentAt', _order: 'desc' },
    });
  }

  setRecommendationApplied(id: number, applied: boolean): Observable<Recommendation> {
    return this.http.patch<Recommendation>(`${this.baseUrl}/recommendations/${id}`, { applied });
  }

  reply(messageId: number, body: string): Observable<MessageReply> {
    return this.http.post<MessageReply>(`${this.baseUrl}/messages/${messageId}/replies`, { body });
  }
}
