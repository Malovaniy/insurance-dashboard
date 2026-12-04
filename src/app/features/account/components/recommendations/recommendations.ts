import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Button } from '../../../../shared/ui/button/button';
import { Icon } from '../../../../shared/ui/icon/icon';
import { AccountFacade } from '../../data-access/account-facade';

/** AI suggestions; "Apply" is optimistic and rolls back if the server refuses. */
@Component({
  selector: 'app-recommendations',
  imports: [Button, Icon],
  template: `
    <h4 class="title" id="recommendations-title">
      <app-icon name="rocket" [size]="24" />
      AI-Powered Recommendations
    </h4>
    <ul class="list">
      @for (recommendation of facade.insights()?.recommendations ?? []; track recommendation.id) {
        @let pending = facade.pendingRecommendationIds().includes(recommendation.id);
        <li class="item">
          <div class="text">
            <p class="item__title" [id]="'recommendation-' + recommendation.id">
              {{ recommendation.title }}
            </p>
            <p class="item__description">{{ recommendation.description }}</p>
          </div>
          @if (recommendation.applied) {
            <span class="applied" role="status">
              <app-icon
                [name]="pending ? 'loader-circle' : 'check'"
                [size]="18"
                [class.spin]="pending"
              />
              {{ pending ? 'Applying…' : 'Applied' }}
            </span>
          } @else {
            <button
              type="button"
              appButton="success"
              class="apply"
              [disabled]="!facade.canEdit()"
              [attr.aria-describedby]="'recommendation-' + recommendation.id"
              [title]="facade.canEdit() ? '' : 'Viewers cannot apply recommendations'"
              (click)="facade.applyRecommendation(recommendation.id)"
            >
              Apply
            </button>
          }
        </li>
      } @empty {
        <li class="item__description">No recommendations for this account yet.</li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      padding: var(--space-5) var(--space-6);
      background: var(--color-surface-raised);
      border-radius: var(--radius-xl);
    }
    .title {
      display: flex;
      gap: var(--space-2);
      align-items: center;
      margin: 0;
      font-size: var(--font-size-xl);
      font-weight: 500;
      color: var(--color-success);
    }
    .list {
      display: flex;
      flex-direction: column;
      gap: var(--space-6);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .item {
      display: flex;
      gap: var(--space-8);
      align-items: center;
      justify-content: space-between;
    }
    .item__title {
      margin: 0 0 var(--space-1);
      font-size: var(--font-size-md);
    }
    .item__description {
      max-width: 52rem;
      margin: 0;
      font-size: var(--font-size-md);
      color: var(--color-text-muted);
    }
    .apply,
    .applied {
      flex-shrink: 0;
      min-width: 11rem;
    }
    .apply {
      height: 3.5rem;
      font-size: var(--font-size-md);
    }
    .applied {
      display: inline-flex;
      gap: var(--space-2);
      align-items: center;
      justify-content: center;
      height: 3.5rem;
      color: var(--color-success);
      border: 1px solid currentcolor;
      border-radius: var(--radius-pill);
    }
    .spin {
      animation: spin 1s linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(1turn);
      }
    }
    @media (max-width: 767px) {
      .item {
        flex-direction: column;
        align-items: stretch;
      }
    }
  `,
  host: { role: 'region', 'aria-labelledby': 'recommendations-title' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Recommendations {
  protected readonly facade = inject(AccountFacade);
}
