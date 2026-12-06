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
  templateUrl: './list-toolbar.html',
  styleUrl: './list-toolbar.scss',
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
