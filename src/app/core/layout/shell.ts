import { ChangeDetectionStrategy, Component, type ElementRef, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastOutlet } from '../notifications/toast-outlet';
import { MainNav } from './main-nav';
import { TopBar } from './top-bar';

/** Application frame: skip link, top bar, navigation, routed content and toasts. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, TopBar, MainNav, ToastOutlet],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  /**
   * With `<base href="/">` a bare `#main-content` link would navigate to the root
   * URL, so focus the landmark directly instead (no reload, no route change).
   */
  protected skipToMain(event: MouseEvent): void {
    event.preventDefault();
    const main = this.main().nativeElement;
    main.focus();
    main.scrollIntoView();
  }
}
