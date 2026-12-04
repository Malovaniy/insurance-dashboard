import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ACCOUNT_STAGES, type AccountStage } from '../../../../core/models/account.model';
import { Icon } from '../../../../shared/ui/icon/icon';

const STAGE_LABELS: Record<AccountStage, string> = {
  submitted: 'Submitted',
  review: 'Review',
  quote: 'Quote',
  bind: 'Bind',
  issue: 'Issue',
  renew: 'Renew',
};

/** Lifecycle stepper; every stage up to the current one is complete. */
@Component({
  selector: 'app-account-status',
  imports: [Icon],
  template: `
    <ol class="steps">
      @for (step of steps(); track step.id) {
        <li
          class="step"
          [class.step--done]="step.done"
          [attr.aria-current]="step.current ? 'step' : null"
        >
          <span class="marker" aria-hidden="true">
            <app-icon name="check" [size]="14" [strokeWidth]="2.5" />
          </span>
          <span class="label">{{ step.label }}</span>
          <span class="sr-only">{{ step.done ? '(completed)' : '(not started)' }}</span>
        </li>
      }
    </ol>
  `,
  styles: `
    :host {
      display: block;
      padding: var(--space-6) var(--space-4);
    }
    .steps {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .step {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      align-items: center;
      font-size: clamp(var(--font-size-md), 1.25vw, var(--font-size-xl));
      text-align: center;
    }
    /* Dashed connector to the previous step. */
    .step + .step::before {
      position: absolute;
      top: 1.125rem;
      right: calc(50% + 1.5rem);
      left: calc(-50% + 1.5rem);
      border-top: 1.5px dashed var(--color-text-subtle);
      content: '';
    }
    .step--done + .step--done::before {
      border-color: var(--color-success);
    }
    .marker {
      display: grid;
      place-items: center;
      width: 2.25rem;
      height: 2.25rem;
      color: var(--color-text-subtle);
      border: 2px dashed currentcolor;
      border-radius: 50%;
    }
    .step--done .marker {
      color: var(--color-success);
      border-style: solid;
    }
    .label {
      white-space: nowrap;
    }
    @media (max-width: 767px) {
      .step {
        font-size: var(--font-size-sm);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountStatus {
  readonly stage = input.required<AccountStage>();

  protected readonly steps = computed(() => {
    const currentIndex = ACCOUNT_STAGES.indexOf(this.stage());
    return ACCOUNT_STAGES.map((id, index) => ({
      id,
      label: STAGE_LABELS[id],
      done: index <= currentIndex,
      current: index === currentIndex,
    }));
  });
}
