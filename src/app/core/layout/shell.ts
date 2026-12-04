import { ChangeDetectionStrategy, Component, type ElementRef, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastOutlet } from '../notifications/toast-outlet';
import { MainNav } from './main-nav';
import { TopBar } from './top-bar';

/** Application frame: skip link, top bar, navigation, routed content and toasts. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, TopBar, MainNav, ToastOutlet],
  template: `
    <a class="skip-link" href="#main-content" (click)="skipToMain($event)">Skip to main content</a>
    <header>
      <app-top-bar />
      <app-main-nav class="page nav" />
    </header>
    <main #main id="main-content" class="page main" tabindex="-1">
      <router-outlet />
    </main>
    <app-toast-outlet />
  `,
  styles: `
    :host {
      display: block;
      padding-bottom: var(--space-12);
    }
    .nav {
      display: block;
      padding-block: var(--space-4);
    }
    .main {
      display: block;
      outline: none;
    }
    .skip-link {
      position: absolute;
      top: var(--space-2);
      left: var(--space-2);
      z-index: 1200;
      padding: var(--space-2) var(--space-4);
      color: var(--color-text-inverse);
      background: var(--color-primary-fill);
      border-radius: var(--radius-pill);
      transform: translateY(-200%);
    }
    .skip-link:focus {
      transform: none;
    }
  `,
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
