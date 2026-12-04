import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '../../shared/ui/button/button';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';

@Component({
  selector: 'app-not-found',
  imports: [EmptyState, Button, RouterLink],
  template: `
    <h1 class="sr-only">Page not found</h1>
    <app-empty-state
      icon="circle-alert"
      title="We couldn't find that page"
      message="The link may be broken or the page may have moved."
    >
      <a appButton="outline" size="sm" routerLink="/dashboard">Go to dashboard</a>
    </app-empty-state>
  `,
  styles: `
    :host {
      display: block;
      padding-top: var(--space-12);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {}
