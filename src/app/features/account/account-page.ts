import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { type Account } from '../../core/models/account.model';
import { Card } from '../../shared/ui/card/card';
import { Icon } from '../../shared/ui/icon/icon';
import { Skeleton } from '../../shared/ui/skeleton/skeleton';
import { AccountHeader } from './components/account-header/account-header';
import { AccountStatus } from './components/account-status/account-status';
import { Communication } from './components/communication/communication';
import { ComplianceChecklist } from './components/compliance-checklist/compliance-checklist';
import { DecisionSupport } from './components/decision-support/decision-support';
import { NeedsAttention } from './components/needs-attention/needs-attention';
import { PerformanceMetrics } from './components/performance-metrics/performance-metrics';
import { PoliciesTable } from './components/policies-table/policies-table';
import { PolicyCards } from './components/policy-cards/policy-cards';
import { AccountFacade } from './data-access/account-facade';

/** Account overview. Lower, heavier blocks are deferred until they scroll into view. */
@Component({
  selector: 'app-account-page',
  imports: [
    AccountHeader,
    AccountStatus,
    Card,
    Communication,
    ComplianceChecklist,
    DecisionSupport,
    Icon,
    NeedsAttention,
    PerformanceMetrics,
    PoliciesTable,
    PolicyCards,
    RouterLink,
    RouterOutlet,
    Skeleton,
  ],
  templateUrl: './account-page.html',
  styleUrl: './account-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountPage {
  /** Resolved by `accountResolver`, bound through `withComponentInputBinding`. */
  readonly account = input.required<Account>();

  protected readonly facade = inject(AccountFacade);

  protected readonly attention = computed(() => this.facade.insights()?.attention ?? []);

  constructor() {
    this.facade.connect(this.account);
  }
}
