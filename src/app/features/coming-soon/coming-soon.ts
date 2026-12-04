import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '../../shared/ui/button/button';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';

/** Placeholder for navigation targets outside the scope of the assignment. */
@Component({
  selector: 'app-coming-soon',
  imports: [EmptyState, Button, RouterLink],
  template: `
    <h1 class="sr-only">{{ title() }}</h1>
    <app-empty-state
      icon="layers"
      [title]="title() + ' is coming soon'"
      message="This section is outside the scope of this demo."
    >
      <a appButton="outline" size="sm" routerLink="/dashboard">Back to dashboard</a>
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
export class ComingSoon {
  /** Bound from route data via `withComponentInputBinding`. */
  readonly title = input('This page');
}
