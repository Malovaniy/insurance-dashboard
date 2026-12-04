import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { type WorkQueueId } from '../../../../core/models/work-item.model';
import { Avatar } from '../../../../shared/ui/avatar/avatar';
import { Card } from '../../../../shared/ui/card/card';
import { EmptyState } from '../../../../shared/ui/empty-state/empty-state';
import { ErrorState } from '../../../../shared/ui/error-state/error-state';
import { Icon } from '../../../../shared/ui/icon/icon';
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton';
import { StatusDot } from '../../../../shared/ui/status-dot/status-dot';
import { TabGroup } from '../../../../shared/ui/tab-group/tab-group';
import { workStatusTone } from '../../../../shared/utils/tones';
import { DashboardFacade } from '../../data-access/dashboard-facade';

const SKELETON_ROWS = [1, 2, 3, 4, 5, 6];

@Component({
  selector: 'app-work-queue',
  imports: [
    Card,
    TabGroup,
    Avatar,
    StatusDot,
    Skeleton,
    EmptyState,
    ErrorState,
    Icon,
    DatePipe,
    RouterLink,
    CdkMenuTrigger,
    CdkMenu,
    CdkMenuItem,
  ],
  templateUrl: './work-queue.html',
  styleUrl: './work-queue.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkQueue {
  protected readonly facade = inject(DashboardFacade);
  protected readonly statusTone = workStatusTone;
  protected readonly skeletonRows = SKELETON_ROWS;
  protected readonly panelId = 'work-queue-panel';

  protected selectQueue(queue: string): void {
    this.facade.selectQueue(queue as WorkQueueId);
  }
}
