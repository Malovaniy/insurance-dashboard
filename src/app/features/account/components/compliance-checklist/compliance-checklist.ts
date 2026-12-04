import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ErrorState } from '../../../../shared/ui/error-state/error-state';
import { Icon } from '../../../../shared/ui/icon/icon';
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton';
import { AccountFacade } from '../../data-access/account-facade';

const SKELETON_ITEMS = [1, 2, 3, 4] as const;

/** KYC / documentation / approval checks for the account. */
@Component({
  selector: 'app-compliance-checklist',
  imports: [ErrorState, Icon, Skeleton],
  template: `
    @switch (facade.insightsStatus()) {
      @case ('error') {
        <app-error-state
          message="Compliance checks could not be loaded."
          (retry)="facade.retryInsights()"
        />
      }
      @case ('success') {
        <ul class="checks">
          @for (item of facade.insights()?.compliance.items ?? []; track item.key) {
            <li class="check" [class.check--open]="!item.done">
              <app-icon [name]="item.done ? 'circle-check' : 'circle-dashed'" [size]="22" />
              {{ item.label }}
              <span class="sr-only">{{ item.done ? '(done)' : '(outstanding)' }}</span>
            </li>
          }
        </ul>
      }
      @default {
        <ul class="checks" aria-hidden="true">
          @for (item of skeletonItems; track item) {
            <li class="check"><app-skeleton width="11rem" /></li>
          }
        </ul>
      }
    }
  `,
  styles: `
    :host {
      display: block;
      padding: var(--space-6);
    }
    .checks {
      display: grid;
      grid-template-columns: repeat(2, max-content);
      gap: var(--space-8) 3.5rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .check {
      display: flex;
      gap: var(--space-2);
      align-items: center;
      font-size: clamp(var(--font-size-md), 0.95vw, var(--font-size-lg));
    }
    .check app-icon {
      color: var(--color-success);
    }
    .check--open app-icon {
      color: var(--color-warning);
    }
    @media (max-width: 767px) {
      .checks {
        grid-template-columns: 1fr;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComplianceChecklist {
  protected readonly facade = inject(AccountFacade);
  protected readonly skeletonItems = SKELETON_ITEMS;
}
