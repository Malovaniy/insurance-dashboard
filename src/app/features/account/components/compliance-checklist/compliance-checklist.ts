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
  templateUrl: './compliance-checklist.html',
  styleUrl: './compliance-checklist.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComplianceChecklist {
  protected readonly facade = inject(AccountFacade);
  protected readonly skeletonItems = SKELETON_ITEMS;
}
