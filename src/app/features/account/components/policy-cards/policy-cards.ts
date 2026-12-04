import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmptyState } from '../../../../shared/ui/empty-state/empty-state';
import { ErrorState } from '../../../../shared/ui/error-state/error-state';
import { Icon } from '../../../../shared/ui/icon/icon';
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton';
import { lobAppearance } from '../../../../shared/utils/line-of-business';
import { AccountFacade } from '../../data-access/account-facade';

const SKELETON_CARDS = [1, 2, 3, 4] as const;

/** Horizontally scrolling summary card per policy. */
@Component({
  selector: 'app-policy-cards',
  imports: [RouterLink, CurrencyPipe, DatePipe, EmptyState, ErrorState, Icon, Skeleton],
  templateUrl: './policy-cards.html',
  styleUrl: './policy-cards.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolicyCards {
  protected readonly facade = inject(AccountFacade);
  protected readonly skeletonCards = SKELETON_CARDS;

  protected readonly cards = computed(() =>
    this.facade.policies().map((policy) => ({ policy, appearance: lobAppearance(policy.lob) })),
  );
}
