import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

let nextSearchId = 0;

/** Rounded search field with a visually hidden label. */
@Component({
  selector: 'app-search-input',
  templateUrl: './search-input.html',
  styleUrl: './search-input.scss',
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
