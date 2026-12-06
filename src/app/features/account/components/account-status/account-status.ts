import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ACCOUNT_STAGES, type AccountStage } from '../../../../core/models/account.model';
import { Icon } from '../../../../shared/ui/icon/icon';

const STAGE_LABELS: Record<AccountStage, string> = {
  submitted: 'Submitted',
  review: 'Review',
  quote: 'Quote',
  bind: 'Bind',
  issue: 'Issue',
  renew: 'Renew',
};

/** Lifecycle stepper; every stage up to the current one is complete. */
@Component({
  selector: 'app-account-status',
  imports: [Icon],
  templateUrl: './account-status.html',
  styleUrl: './account-status.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountStatus {
  readonly stage = input.required<AccountStage>();

  protected readonly steps = computed(() => {
    const currentIndex = ACCOUNT_STAGES.indexOf(this.stage());
    return ACCOUNT_STAGES.map((id, index) => ({
      id,
      label: STAGE_LABELS[id],
      done: index <= currentIndex,
      current: index === currentIndex,
    }));
  });
}
