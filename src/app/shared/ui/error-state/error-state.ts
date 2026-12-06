import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Button } from '../button/button';
import { Icon } from '../icon/icon';

/** Inline error block with an optional retry action. */
@Component({
  selector: 'app-error-state',
  imports: [Icon, Button],
  templateUrl: './error-state.html',
  styleUrl: './error-state.scss',
  host: { role: 'alert' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorState {
  readonly message = input('Something went wrong while loading this section.');
  readonly retry = output();
}
