import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { EmptyState } from '../../../../shared/ui/empty-state/empty-state';
import { Icon } from '../../../../shared/ui/icon/icon';
import { WinnabilityPanel } from '../winnability-panel/winnability-panel';
import { DEFAULT_PANEL, INSIGHT_GROUPS } from './decision-nav';

/** "Account Details": grouped side navigation and the selected insight panel. */
@Component({
  selector: 'app-decision-support',
  imports: [EmptyState, Icon, WinnabilityPanel],
  templateUrl: './decision-support.html',
  styleUrl: './decision-support.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DecisionSupport {
  protected readonly groups = INSIGHT_GROUPS;
  protected readonly selected = signal(DEFAULT_PANEL);
  protected readonly expanded = signal<ReadonlySet<string>>(new Set([INSIGHT_GROUPS[0]?.id ?? '']));

  protected readonly selectedPanel = computed(() =>
    this.groups.flatMap((group) => group.panels).find((panel) => panel.id === this.selected()),
  );

  protected toggle(groupId: string): void {
    this.expanded.update((expanded) => {
      const next = new Set(expanded);
      if (!next.delete(groupId)) next.add(groupId);
      return next;
    });
  }

  protected select(panelId: string): void {
    this.selected.set(panelId);
  }
}
