import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { type Observable } from 'rxjs';
import { API_URL } from '../api/api-url';
import { type WorkItem } from '../models/work-item.model';

@Injectable({ providedIn: 'root' })
export class WorkQueueApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_URL);

  /** All queues at once: tab counters are derived on the client. */
  list(): Observable<WorkItem[]> {
    return this.http.get<WorkItem[]>(`${this.baseUrl}/workQueue`, {
      params: { _sort: 'created', _order: 'desc' },
    });
  }
}
