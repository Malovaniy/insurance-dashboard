import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  input,
  model,
  viewChildren,
} from '@angular/core';

export interface TabOption {
  id: string;
  label: string;
  count?: number | null;
}

let nextTabGroupId = 0;

const NAVIGATION_KEYS = ['ArrowLeft', 'ArrowRight', 'Home', 'End'] as const;
type NavigationKey = (typeof NAVIGATION_KEYS)[number];

/**
 * Segmented tab list following the WAI-ARIA tabs pattern: roving tabindex,
 * arrow/Home/End keys move focus and select (automatic activation).
 */
@Component({
  selector: 'app-tab-group',
  template: `
    <div class="tabs" role="tablist" [attr.aria-label]="ariaLabel()">
      @for (tab of tabs(); track tab.id) {
        @let active = tab.id === selected();
        <button
          #tabButton
          type="button"
          role="tab"
          class="tab"
          [class.tab--active]="active"
          [id]="tabId(tab.id)"
          [attr.aria-selected]="active"
          [attr.aria-controls]="panelId()"
          [tabIndex]="active ? 0 : -1"
          (click)="select(tab.id)"
          (keydown)="onKeydown($event)"
        >
          {{ tab.label }}
          @if (tab.count !== null && tab.count !== undefined) {
            <span class="tab__count">({{ tab.count }})</span>
          }
        </button>
      }
    </div>
  `,
  styleUrl: './tab-group.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabGroup {
  readonly tabs = input.required<readonly TabOption[]>();
  readonly selected = model.required<string>();
  readonly ariaLabel = input.required<string>();
  /** Id of the tab panel controlled by this tab list. */
  readonly panelId = input<string | null>(null);

  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');
  private readonly groupId = `tabs-${nextTabGroupId++}`;

  tabId(id: string): string {
    return `${this.groupId}-${id}`;
  }

  protected select(id: string): void {
    this.selected.set(id);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!isNavigationKey(event.key)) return;
    const tabs = this.tabs();
    if (tabs.length === 0) return;

    const current = Math.max(
      0,
      tabs.findIndex((tab) => tab.id === this.selected()),
    );
    const next = nextIndex(event.key, current, tabs.length);
    const tab = tabs[next];
    if (!tab) return;

    event.preventDefault();
    this.select(tab.id);
    this.buttons()[next]?.nativeElement.focus();
  }
}

function isNavigationKey(key: string): key is NavigationKey {
  return (NAVIGATION_KEYS as readonly string[]).includes(key);
}

function nextIndex(key: NavigationKey, current: number, length: number): number {
  switch (key) {
    case 'ArrowLeft':
      return (current - 1 + length) % length;
    case 'ArrowRight':
      return (current + 1) % length;
    case 'Home':
      return 0;
    case 'End':
      return length - 1;
  }
}
