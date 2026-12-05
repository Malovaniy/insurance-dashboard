import { Dialog } from '@angular/cdk/dialog';
import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import {
  POLICY_STATUSES,
  type Policy,
  type PolicyStatus,
} from '../../../../core/models/policy.model';
import { Badge } from '../../../../shared/ui/badge/badge';
import { Button } from '../../../../shared/ui/button/button';
import { confirmAction } from '../../../../shared/ui/confirm-dialog/confirm-dialog';
import { EmptyState } from '../../../../shared/ui/empty-state/empty-state';
import { ErrorState } from '../../../../shared/ui/error-state/error-state';
import { Icon } from '../../../../shared/ui/icon/icon';
import { ListToolbar, type ToolbarOption } from '../../../../shared/ui/list-toolbar/list-toolbar';
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton';
import { type Tone, StatusDot } from '../../../../shared/ui/status-dot/status-dot';
import { lobAppearance } from '../../../../shared/utils/line-of-business';
import { lossRatioTone } from '../../../../shared/utils/tones';
import { AccountFacade } from '../../data-access/account-facade';
import { ALL, filterPolicies, type PolicyGrouping } from '../../data-access/list-filters';
import { policyTotals, rateChange } from '../../data-access/policy-aggregates';

const FILTER_OPTIONS: ToolbarOption<PolicyStatus | typeof ALL>[] = [
  { value: ALL, label: 'All policies' },
  ...POLICY_STATUSES.map((status) => ({ value: status, label: status })),
];

const GROUP_OPTIONS: ToolbarOption<PolicyGrouping>[] = [
  { value: 'none', label: 'No grouping' },
  { value: 'status', label: 'Status' },
  { value: 'lob', label: 'Line of business' },
];

const STATUS_TONES: Record<PolicyStatus, Tone> = {
  Active: 'success',
  Pending: 'warning',
  Expired: 'neutral',
};

/** Rate changes above this many percent are highlighted as a pricing risk. */
const RATE_CHANGE_ALERT = 5;

const SKELETON_ROWS = [1, 2, 3, 4] as const;
/** LINE … LOSS RATIO plus the actions column. */
export const POLICY_COLUMN_COUNT = 12;

/** Policy schedule with premiums, rate change and loss ratio, plus a totals row. */
@Component({
  selector: 'app-policies-table',
  imports: [
    Badge,
    Button,
    CdkMenu,
    CdkMenuItem,
    CdkMenuTrigger,
    CurrencyPipe,
    DatePipe,
    EmptyState,
    ErrorState,
    Icon,
    ListToolbar,
    RouterLink,
    Skeleton,
    StatusDot,
  ],
  templateUrl: './policies-table.html',
  styleUrl: './policies-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PoliciesTable {
  protected readonly facade = inject(AccountFacade);
  private readonly dialog = inject(Dialog);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly filterOptions = FILTER_OPTIONS;
  protected readonly groupOptions = GROUP_OPTIONS;
  protected readonly skeletonRows = SKELETON_ROWS;
  protected readonly columnCount = POLICY_COLUMN_COUNT;

  protected readonly search = signal('');
  protected readonly status = signal<PolicyStatus | typeof ALL>(ALL);
  protected readonly grouping = signal<PolicyGrouping>('none');

  protected readonly groups = computed(() =>
    filterPolicies(this.facade.policies(), {
      q: this.search(),
      status: this.status(),
      group: this.grouping(),
    }).map((group) => ({
      ...group,
      rows: group.items.map((policy) => this.toRow(policy)),
    })),
  );

  /** Totals follow the filter, so they always describe the rows on screen. */
  protected readonly totals = computed(() =>
    policyTotals(this.groups().flatMap((group) => group.items)),
  );

  protected readonly lossRatioTone = lossRatioTone;

  /** The row the user picked last; it stays highlighted until another row is picked. */
  protected readonly activeId = signal<number | null>(null);

  /** The picked policy while its row is on screen and saved (not mid-save, not filtered out). */
  protected readonly activePolicy = computed(() => {
    const id = this.activeId();
    if (id === null || id < 0) return null;
    return (
      this.groups()
        .flatMap((group) => group.items)
        .find((policy) => policy.id === id) ?? null
    );
  });

  protected toggleActive(id: number): void {
    this.activeId.update((current) => (current === id ? null : id));
  }

  protected confirmDelete(policy: Policy): void {
    confirmAction(this.dialog, {
      title: 'Delete policy?',
      message: `${policy.lob} ${policy.policyNo} will be removed from this account.`,
      confirmLabel: 'Delete policy',
    })
      .pipe(filter(Boolean), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.facade.deletePolicy(policy.id));
  }

  /** Enter/Space on the row itself; keys on the row's own buttons keep their meaning. */
  protected onRowKey(event: Event, id: number): void {
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    this.toggleActive(id);
  }

  private toRow(policy: Policy) {
    const change = rateChange(policy);
    return {
      policy,
      appearance: lobAppearance(policy.lob),
      statusTone: STATUS_TONES[policy.status],
      rateChange: change,
      rateAlert: change !== null && change > RATE_CHANGE_ALERT,
      saving: policy.id < 0,
    };
  }
}
