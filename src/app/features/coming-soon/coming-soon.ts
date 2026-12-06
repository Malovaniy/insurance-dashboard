import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '../../shared/ui/button/button';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';

/** Placeholder for navigation targets outside the scope of the assignment. */
@Component({
  selector: 'app-coming-soon',
  imports: [EmptyState, Button, RouterLink],
  templateUrl: './coming-soon.html',
  styleUrl: './coming-soon.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComingSoon {
  /** Bound from route data via `withComponentInputBinding`. */
  readonly title = input('This page');
}
