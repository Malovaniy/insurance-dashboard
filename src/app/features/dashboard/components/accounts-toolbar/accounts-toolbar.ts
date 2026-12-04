import { CdkTrapFocus } from '@angular/cdk/a11y';
import {
  CdkMenu,
  CdkMenuGroup,
  CdkMenuItem,
  CdkMenuItemRadio,
  CdkMenuTrigger,
} from '@angular/cdk/menu';
import {
  CdkConnectedOverlay,
  CdkOverlayOrigin,
  type ConnectedPosition,
} from '@angular/cdk/overlay';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ACCOUNT_STATUSES,
  type AccountStatus,
  APPETITES,
  type Appetite,
} from '../../../../core/models/account.model';
import { Button } from '../../../../shared/ui/button/button';
import { SearchInput } from '../../../../shared/ui/search-input/search-input';
import { ACCOUNT_SORT_LABELS } from '../../data-access/account-columns';
import {
  ACCOUNT_SORT_FIELDS,
  type AccountGrouping,
  type AccountSortField,
  type AccountsQuery,
  activeFilterCount,
  type SortDirection,
} from '../../data-access/accounts-query';

export interface SortChange {
  field: AccountSortField | null;
  dir: SortDirection;
}

const GROUPINGS: readonly { value: AccountGrouping; label: string }[] = [
  { value: 'none', label: 'No grouping' },
  { value: 'status', label: 'Status' },
  { value: 'appetite', label: 'Appetite' },
];

const FILTER_POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 8 },
  { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 8 },
];

/**
 * Search, Filter (checkbox popover: several values can be toggled without
 * closing), Sort and Group menus, and the New button.
 */
@Component({
  selector: 'app-accounts-toolbar',
  imports: [
    SearchInput,
    Button,
    RouterLink,
    CdkOverlayOrigin,
    CdkConnectedOverlay,
    CdkTrapFocus,
    CdkMenuTrigger,
    CdkMenu,
    CdkMenuGroup,
    CdkMenuItem,
    CdkMenuItemRadio,
  ],
  templateUrl: './accounts-toolbar.html',
  styleUrl: './accounts-toolbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountsToolbar {
  readonly query = input.required<AccountsQuery>();
  readonly canCreate = input(false, { transform: booleanAttribute });

  readonly searchChange = output<string>();
  readonly statusToggle = output<AccountStatus>();
  readonly appetiteToggle = output<Appetite>();
  readonly filtersClear = output();
  readonly sortChange = output<SortChange>();
  readonly groupingChange = output<AccountGrouping>();

  /** Local text follows the URL but can be edited freely while the search is debounced. */
  protected readonly searchText = linkedSignal(() => this.query().q);
  protected readonly filterOpen = signal(false);
  protected readonly filterCount = computed(() => activeFilterCount(this.query()));

  protected readonly statuses = ACCOUNT_STATUSES;
  protected readonly appetites = APPETITES;
  protected readonly sortFields = ACCOUNT_SORT_FIELDS;
  /** Picking a direction before a column sorts by the first column (account name). */
  protected readonly defaultSortField = ACCOUNT_SORT_FIELDS[0];
  protected readonly sortLabels = ACCOUNT_SORT_LABELS;
  protected readonly groupings = GROUPINGS;
  protected readonly filterPositions = FILTER_POSITIONS;

  protected onSearch(text: string): void {
    this.searchText.set(text);
    this.searchChange.emit(text);
  }

  protected closeFilter(): void {
    this.filterOpen.set(false);
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') this.closeFilter();
  }
}
