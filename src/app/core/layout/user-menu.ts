import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CdkMenu, CdkMenuGroup, CdkMenuItemRadio, CdkMenuTrigger } from '@angular/cdk/menu';
import { ToastStore } from '../notifications/toast-store';
import { ROLE_LABELS, ROLES, type Role } from '../session/role.model';
import { SessionStore } from '../session/session-store';
import { CurrentUserStore } from '../session/current-user-store';

/** Avatar button with a menu to switch the mock role (underwriter / viewer). */
@Component({
  selector: 'app-user-menu',
  imports: [CdkMenuTrigger, CdkMenu, CdkMenuGroup, CdkMenuItemRadio],
  templateUrl: './user-menu.html',
  styleUrl: './user-menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserMenu {
  protected readonly session = inject(SessionStore);
  protected readonly currentUser = inject(CurrentUserStore);
  private readonly toasts = inject(ToastStore);

  protected readonly roles = ROLES;
  protected readonly roleLabels = ROLE_LABELS;

  protected selectRole(role: Role): void {
    if (role === this.session.role()) return;
    this.session.setRole(role);
    this.toasts.info(
      role === 'viewer'
        ? 'Switched to Viewer: editing is disabled.'
        : 'Switched to Underwriter: editing is enabled.',
    );
  }
}
