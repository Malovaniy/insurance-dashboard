import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '../../../../shared/ui/button/button';
import { Card } from '../../../../shared/ui/card/card';
import { QUICK_ACTIONS } from './quick-actions.config';

@Component({
  selector: 'app-quick-actions',
  imports: [Card, Button, RouterLink],
  templateUrl: './quick-actions.html',
  styleUrl: './quick-actions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickActions {
  protected readonly actions = QUICK_ACTIONS;
}
