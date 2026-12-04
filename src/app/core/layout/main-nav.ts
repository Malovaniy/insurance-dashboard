import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Icon } from '../../shared/ui/icon/icon';
import { NAV_ITEMS } from './nav-items';

/**
 * Pill navigation. When the pills overflow (tablet widths) the list scrolls
 * horizontally and arrow buttons appear, mirroring the design.
 */
@Component({
  selector: 'app-main-nav',
  imports: [RouterLink, RouterLinkActive, Icon],
  templateUrl: './main-nav.html',
  styleUrl: './main-nav.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainNav {
  protected readonly items = NAV_ITEMS;
  protected readonly overflowing = signal(false);
  protected readonly canScrollBack = signal(false);
  protected readonly canScrollForward = signal(false);

  private readonly track = viewChild.required<ElementRef<HTMLUListElement>>('track');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.updateScrollState());
      observer.observe(this.track().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected scroll(direction: 1 | -1): void {
    const element = this.track().nativeElement;
    element.scrollBy({ left: direction * element.clientWidth * 0.6, behavior: 'smooth' });
  }

  protected updateScrollState(): void {
    const { scrollLeft, scrollWidth, clientWidth } = this.track().nativeElement;
    this.overflowing.set(scrollWidth > clientWidth + 1);
    this.canScrollBack.set(scrollLeft > 1);
    this.canScrollForward.set(scrollLeft + clientWidth < scrollWidth - 1);
  }
}
