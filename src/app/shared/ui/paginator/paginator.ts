import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Icon } from '../icon/icon';

const WINDOW = 5;
let nextPaginatorId = 0;

/** Accessible pagination: range summary, page-size select and a window of page buttons. */
@Component({
  selector: 'app-paginator',
  imports: [Icon],
  templateUrl: './paginator.html',
  styleUrl: './paginator.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Paginator {
  readonly page = input.required<number>();
  readonly pageCount = input.required<number>();
  readonly total = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly pageSizes = input<readonly number[]>([5, 10, 20]);
  readonly label = input('Pagination');

  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();

  protected readonly sizeId = `page-size-${nextPaginatorId++}`;

  protected readonly range = computed(() => {
    if (this.total() === 0) return { from: 0, to: 0 };
    const from = (this.page() - 1) * this.pageSize() + 1;
    return { from, to: Math.min(this.total(), from + this.pageSize() - 1) };
  });

  protected readonly pages = computed(() => {
    const count = this.pageCount();
    const start = Math.max(1, Math.min(this.page() - Math.floor(WINDOW / 2), count - WINDOW + 1));
    return Array.from({ length: Math.min(WINDOW, count) }, (_, i) => start + i);
  });

  protected onSizeChange(event: Event): void {
    this.pageSizeChange.emit(Number((event.target as HTMLSelectElement).value));
  }
}
