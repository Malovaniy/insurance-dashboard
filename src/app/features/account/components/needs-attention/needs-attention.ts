import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { type AttentionItem } from '../../../../core/models/account-insights.model';
import { type LoadStatus } from '../../../../core/models/load-status.model';
import { Icon } from '../../../../shared/ui/icon/icon';
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton';

const SKELETON_ITEMS = [1, 2, 3] as const;

/** Outstanding tasks for the account (surveys, inspections, claims). */
@Component({
  selector: 'app-needs-attention',
  imports: [RouterLink, Icon, Skeleton],
  template: `
    <h2 class="title" id="attention-title">
      <app-icon name="circle-alert" [size]="22" />
      Needs Attention
    </h2>
    @switch (status()) {
      @case ('error') {
        <p class="error">
          Attention items could not be loaded.
          <button type="button" class="text-link" (click)="retry.emit()">Try again</button>
        </p>
      }
      @case ('success') {
        @if (items().length) {
          <ul class="items">
            @for (item of items(); track item.id) {
              <li class="item">
                <span class="item__title">{{ item.title }}</span>
                <span class="item__detail">{{ item.detail }}</span>
                <a class="text-link" routerLink="/documents">
                  {{ item.linkLabel }}<span class="sr-only">: {{ item.title }}</span>
                  <app-icon name="arrow-right" [size]="14" />
                </a>
              </li>
            }
          </ul>
        } @else {
          <p class="error">Nothing needs your attention right now.</p>
        }
      }
      @default {
        <ul class="items" aria-hidden="true">
          @for (item of skeletonItems; track item) {
            <li class="item">
              <app-skeleton width="9rem" />
              <app-skeleton width="7rem" height="0.75rem" />
              <app-skeleton width="6rem" height="0.875rem" />
            </li>
          }
        </ul>
      }
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      padding: var(--space-4) var(--space-5);
      background: var(--color-surface);
      border: 1px solid var(--color-warning);
      border-radius: var(--radius-xl);
    }
    .title {
      display: flex;
      gap: var(--space-2);
      align-items: center;
      margin: 0;
      font-size: var(--font-size-xl);
      font-weight: 400;
      color: var(--color-warning);
    }
    .items {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr));
      gap: var(--space-4);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .item {
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
    }
    .item__title {
      font-size: clamp(var(--font-size-md), 0.94vw, var(--font-size-lg));
    }
    .item__detail {
      font-size: var(--font-size-sm);
      color: var(--color-text-subtle);
    }
    .text-link {
      font-size: var(--font-size-md);
    }
    .error {
      margin: 0;
      color: var(--color-text-muted);
    }
  `,
  host: { role: 'region', 'aria-labelledby': 'attention-title' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NeedsAttention {
  readonly items = input.required<readonly AttentionItem[]>();
  readonly status = input.required<LoadStatus>();
  readonly retry = output();

  protected readonly skeletonItems = SKELETON_ITEMS;
}
