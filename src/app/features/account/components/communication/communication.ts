import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  MESSAGE_STATUSES,
  type MessageStatus,
} from '../../../../core/models/account-insights.model';
import { EmptyState } from '../../../../shared/ui/empty-state/empty-state';
import { ErrorState } from '../../../../shared/ui/error-state/error-state';
import { ListToolbar, type ToolbarOption } from '../../../../shared/ui/list-toolbar/list-toolbar';
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton';
import { AccountFacade } from '../../data-access/account-facade';
import {
  ALL,
  filterMessages,
  MESSAGE_STATUS_LABELS,
  type MessageGrouping,
} from '../../data-access/list-filters';
import { MessageCard } from '../message-card/message-card';

const FILTER_OPTIONS: ToolbarOption<MessageStatus | typeof ALL>[] = [
  { value: ALL, label: 'All messages' },
  ...MESSAGE_STATUSES.map((value) => ({ value, label: MESSAGE_STATUS_LABELS[value] })),
];

const GROUP_OPTIONS: ToolbarOption<MessageGrouping>[] = [
  { value: 'none', label: 'No grouping' },
  { value: 'status', label: 'Status' },
  { value: 'author', label: 'Sender' },
];

const SKELETON_CARDS = [1, 2, 3, 4] as const;

/** Broker correspondence for the account, filtered on the client. */
@Component({
  selector: 'app-communication',
  imports: [EmptyState, ErrorState, ListToolbar, MessageCard, Skeleton],
  templateUrl: './communication.html',
  styleUrl: './communication.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Communication {
  protected readonly facade = inject(AccountFacade);
  protected readonly filterOptions = FILTER_OPTIONS;
  protected readonly groupOptions = GROUP_OPTIONS;
  protected readonly skeletonCards = SKELETON_CARDS;

  protected readonly search = signal('');
  protected readonly status = signal<MessageStatus | typeof ALL>(ALL);
  protected readonly grouping = signal<MessageGrouping>('none');

  protected readonly groups = computed(() =>
    filterMessages(this.facade.messages(), {
      q: this.search(),
      status: this.status(),
      group: this.grouping(),
    }),
  );

  protected readonly resultSummary = computed(() => {
    const count = this.groups().reduce((total, group) => total + group.items.length, 0);
    return `${count} ${count === 1 ? 'message' : 'messages'} shown`;
  });
}
