import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '../../../../shared/ui/button/button';
import { Card } from '../../../../shared/ui/card/card';
import { QUICK_ACTIONS } from './quick-actions.config';

@Component({
  selector: 'app-quick-actions',
  imports: [Card, Button, RouterLink],
  template: `
    <app-card heading="Quick actions">
      <ul class="actions" role="list">
        @for (action of actions; track action.path) {
          <li>
            <a appButton block [routerLink]="action.path">{{ action.label }}</a>
          </li>
        }
      </ul>
    </app-card>
  `,
  styles: `
    :host {
      display: block;
    }
    /* 264px card in the design: less air under the last button. */
    app-card {
      padding-bottom: var(--space-4);
    }
    .actions {
      display: flex;
      flex-direction: column;
      gap: 0.3125rem;
      margin: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickActions {
  protected readonly actions = QUICK_ACTIONS;
}
