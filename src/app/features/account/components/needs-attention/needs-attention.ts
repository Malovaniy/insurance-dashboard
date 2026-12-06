import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { type AttentionItem } from '../../../../core/models/account-insights.model';
import { type LoadStatus } from '../../../../core/models/load-status.model';
import { Icon } from '../../../../shared/ui/icon/icon';
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton';

const SKELETON_ITEMS = [1, 2, 3] as const;

/** Outstanding tasks for the account (surveys, inspections, claims). */
@Component({
  selector: 'app-needs-attention',
  imports: [RouterLink, Icon, Skeleton],
  templateUrl: './needs-attention.html',
  styleUrl: './needs-attention.scss',
  host: { role: 'region', 'aria-labelledby': 'attention-title' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NeedsAttention {
  readonly items = input.required<readonly AttentionItem[]>();
  readonly status = input.required<LoadStatus>();
  readonly retry = output();

  protected readonly skeletonItems = SKELETON_ITEMS;
}
