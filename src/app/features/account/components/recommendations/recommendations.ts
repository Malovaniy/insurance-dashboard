import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Button } from '../../../../shared/ui/button/button';
import { Icon } from '../../../../shared/ui/icon/icon';
import { AccountFacade } from '../../data-access/account-facade';

/** AI suggestions; "Apply" is optimistic and rolls back if the server refuses. */
@Component({
  selector: 'app-recommendations',
  imports: [Button, Icon],
  templateUrl: './recommendations.html',
  styleUrl: './recommendations.scss',
  host: { role: 'region', 'aria-labelledby': 'recommendations-title' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Recommendations {
  protected readonly facade = inject(AccountFacade);
}
