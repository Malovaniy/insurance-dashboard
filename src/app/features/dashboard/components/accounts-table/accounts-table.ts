import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import { DatePipe } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CompactCurrencyPipe } from '../../../../shared/pipes/compact-currency';
import { Badge } from '../../../../shared/ui/badge/badge';
import { Icon } from '../../../../shared/ui/icon/icon';
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton';
import { StatusDot } from '../../../../shared/ui/status-dot/status-dot';
import { WinnabilityDots } from '../../../../shared/ui/winnability-dots/winnability-dots';
import { accountStatusTone, lossRatioTone } from '../../../../shared/utils/tones';
import { type AccountGroup } from '../../data-access/account-groups';
import { ACCOUNT_SORT_LABELS } from '../../data-access/account-columns';
import { type AccountSortField, type SortDirection } from '../../data-access/accounts-query';

interface Column {
  field: AccountSortField;
  label: string;
  numeric?: boolean;
}

const COLUMNS: readonly Column[] = [
  { field: 'name', label: 'Account name/type' },
  { field: 'line', label: 'Line' },
  { field: 'broker', label: 'Broker' },
  { field: 'renewalDate', label: 'Renewal date' },
  { field: 'premium', label: 'Premium', numeric: true },
  { field: 'ratedPremium', label: 'Rated premium', numeric: true },
  { field: 'lossRatio', label: 'Loss ratio' },
  { field: 'appetite', label: 'Appetite' },
  { field: 'status', label: 'Status' },
  { field: 'triage', label: 'Triage' },
  { field: 'winnabilityScore', label: 'Winnability' },
];

const SKELETON_ROWS = [1, 2, 3, 4, 5];

/** Presentational "My accounts" table: sortable headers, grouped rows, row actions. */
@Component({
  selector: 'app-accounts-table',
  imports: [
    RouterLink,
    DatePipe,
    CompactCurrencyPipe,
    Badge,
    StatusDot,
    WinnabilityDots,
    Skeleton,
    Icon,
    CdkMenuTrigger,
    CdkMenu,
    CdkMenuItem,
  ],
  templateUrl: './accounts-table.html',
  styleUrl: './accounts-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountsTable {
  readonly groups = input.required<AccountGroup[]>();
  readonly sort = input<AccountSortField | null>(null);
  readonly dir = input<SortDirection>('asc');
  /** Shows skeleton rows instead of data (first load). */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Data is being refreshed: rows stay visible but dimmed. */
  readonly busy = input(false, { transform: booleanAttribute });
  readonly canEdit = input(false, { transform: booleanAttribute });

  readonly sortBy = output<AccountSortField>();

  protected readonly columns = COLUMNS;
  protected readonly skeletonColumns = COLUMNS.slice(1);
  protected readonly skeletonRows = SKELETON_ROWS;
  protected readonly sortLabels = ACCOUNT_SORT_LABELS;
  protected readonly lossRatioTone = lossRatioTone;
  protected readonly statusTone = accountStatusTone;

  protected ariaSort(field: AccountSortField): 'ascending' | 'descending' | null {
    if (this.sort() !== field) return null;
    return this.dir() === 'asc' ? 'ascending' : 'descending';
  }
}
