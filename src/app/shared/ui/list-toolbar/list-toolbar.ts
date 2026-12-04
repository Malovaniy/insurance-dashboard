import { CdkMenu, CdkMenuGroup, CdkMenuItemRadio, CdkMenuTrigger } from '@angular/cdk/menu';
import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { Button } from '../button/button';
import { SearchInput } from '../search-input/search-input';

export interface ToolbarOption<T extends string = string> {
  value: T;
  label: string;
}

let nextToolbarId = 0;

/**
 * Search + Filter + Group bar for client-side lists (messages, policies).
 * The first option of each menu is the "no filter / no grouping" choice.
 * Extra actions can be projected after the menus.
 */
@Component({
  selector: 'app-list-toolbar',
  imports: [Button, CdkMenu, CdkMenuGroup, CdkMenuItemRadio, CdkMenuTrigger, SearchInput],
  template: `
    <app-search-input [label]="searchLabel()" [(value)]="search" />

    <button type="button" appButton="outline" size="sm" [cdkMenuTriggerFor]="filterMenu">
      Filter
      @if (activeFilter(); as active) {
        <span class="sr-only">(showing {{ active }})</span>
      }
    </button>
    <ng-template #filterMenu>
      <div class="menu-panel" cdkMenu>
        <p class="menu-label" [id]="id + '-filter'">{{ filterLabel() }}</p>
        <div cdkMenuGroup [attr.aria-labelledby]="id + '-filter'">
          @for (option of filterOptions(); track option.value) {
            <button
              type="button"
              class="menu-item"
              cdkMenuItemRadio
              [cdkMenuItemChecked]="filter() === option.value"
              (cdkMenuItemTriggered)="filter.set(option.value)"
            >
              {{ option.label }}
            </button>
          }
        </div>
      </div>
    </ng-template>

    <button type="button" appButton="outline" size="sm" [cdkMenuTriggerFor]="groupMenu">
      Group
    </button>
    <ng-template #groupMenu>
      <div class="menu-panel" cdkMenu>
        <p class="menu-label" [id]="id + '-group'">Group by</p>
        <div cdkMenuGroup [attr.aria-labelledby]="id + '-group'">
          @for (option of groupOptions(); track option.value) {
            <button
              type="button"
              class="menu-item"
              cdkMenuItemRadio
              [cdkMenuItemChecked]="group() === option.value"
              (cdkMenuItemTriggered)="group.set(option.value)"
            >
              {{ option.label }}
            </button>
          }
        </div>
      </div>
    </ng-template>

    <ng-content />
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
      align-items: center;
    }
    [appButton] {
      min-width: 6.25rem;
    }
    [appButton][aria-expanded='true'] {
      background: var(--color-primary-soft);
    }
  `,
  host: { role: 'group', '[attr.aria-label]': 'toolbarLabel()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListToolbar<F extends string, G extends string> {
  readonly search = model('');
  readonly filter = model.required<F>();
  readonly group = model.required<G>();
  readonly toolbarLabel = input.required<string>();
  readonly searchLabel = input.required<string>();
  readonly filterLabel = input('Show');
  readonly filterOptions = input.required<readonly ToolbarOption<F>[]>();
  readonly groupOptions = input.required<readonly ToolbarOption<G>[]>();

  protected readonly id = `list-toolbar-${nextToolbarId++}`;

  protected readonly activeFilter = computed(() => {
    const [all, ...rest] = this.filterOptions();
    if (this.filter() === all?.value) return null;
    return rest.find((option) => option.value === this.filter())?.label ?? null;
  });
}
