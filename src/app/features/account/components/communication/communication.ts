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
  template: `
    <app-list-toolbar
      toolbarLabel="Message tools"
      searchLabel="Search messages"
      [filterOptions]="filterOptions"
      [groupOptions]="groupOptions"
      [(search)]="search"
      [(filter)]="status"
      [(group)]="grouping"
    />

    @switch (facade.messagesStatus()) {
      @case ('error') {
        <app-error-state message="Messages could not be loaded." (retry)="facade.retryMessages()" />
      }
      @case ('success') {
        <p class="sr-only" role="status">{{ resultSummary() }}</p>
        @for (group of groups(); track group.key) {
          @if (group.label) {
            <h3 class="group-title">{{ group.label }} · {{ group.items.length }}</h3>
          }
          <div class="messages">
            @for (message of group.items; track message.id) {
              <app-message-card [message]="message" />
            }
          </div>
        } @empty {
          <app-empty-state
            title="No messages found"
            [message]="
              facade.messages().length
                ? 'Try a different search or filter.'
                : 'Nothing has been sent about this account yet.'
            "
          />
        }
      }
      @default {
        <div class="messages" aria-hidden="true">
          @for (card of skeletonCards; track card) {
            <app-skeleton height="9rem" radius="var(--radius-xl)" />
          }
        </div>
      }
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--space-6);
      padding: var(--space-6);
    }
    /* Masonry-like columns: cards keep their natural height, DOM order stays readable. */
    .messages {
      columns: 2 22rem;
      column-gap: var(--space-4);
      padding: var(--space-2) var(--space-3) 0;
    }
    .messages > * {
      margin-bottom: var(--space-4);
    }
    .group-title {
      margin: 0 0 calc(-1 * var(--space-2));
      font-size: var(--font-size-md);
      font-weight: 500;
      color: var(--color-text-muted);
    }
  `,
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
