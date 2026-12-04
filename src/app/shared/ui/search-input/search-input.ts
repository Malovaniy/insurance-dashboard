import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

let nextSearchId = 0;

/** Rounded search field with a visually hidden label. */
@Component({
  selector: 'app-search-input',
  template: `
    <label class="sr-only" [for]="inputId">{{ label() }}</label>
    <input
      type="search"
      class="field"
      autocomplete="off"
      [id]="inputId"
      [placeholder]="placeholder()"
      [value]="value()"
      (input)="onInput($event)"
    />
  `,
  styles: `
    :host {
      display: block;
      width: var(--search-width, 15.5rem);
    }
    .field {
      width: 100%;
      height: var(--search-height, 1.75rem);
      padding: 0 var(--space-4);
      font-size: var(--font-size-md);
      color: var(--color-text);
      background: var(--color-surface-raised);
      border: 1px solid transparent;
      border-radius: var(--radius-pill);
      transition: border-color var(--duration-fast) var(--easing);
    }
    .field::placeholder {
      color: var(--color-text-subtle);
      opacity: 0.6;
    }
    .field:hover {
      border-color: var(--color-border);
    }
    .field::-webkit-search-cancel-button {
      filter: invert(0.7);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchInput {
  readonly value = model('');
  readonly label = input.required<string>();
  readonly placeholder = input('Search');

  protected readonly inputId = `search-${nextSearchId++}`;

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }
}
