import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Skeleton } from '../../shared/ui/skeleton/skeleton';
import { CurrentUserStore } from '../session/current-user-store';
import { UserMenu } from './user-menu';

/** Greeting, global account search and the user menu. */
@Component({
  selector: 'app-top-bar',
  imports: [Skeleton, UserMenu],
  templateUrl: './top-bar.html',
  styleUrl: './top-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopBar {
  protected readonly currentUser = inject(CurrentUserStore);
  private readonly router = inject(Router);

  /** Global search jumps to the dashboard's account list with the query applied. */
  protected search(event: SubmitEvent, query: string): void {
    event.preventDefault();
    const q = query.trim();
    void this.router.navigate(['/dashboard'], {
      queryParams: { q: q || null, page: null },
      fragment: 'my-accounts',
    });
  }
}
