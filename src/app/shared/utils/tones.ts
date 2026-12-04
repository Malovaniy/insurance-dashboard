import { type AccountStatus } from '../../core/models/account.model';
import { type WorkItemStatus } from '../../core/models/work-item.model';
import { type Tone } from '../ui/status-dot/status-dot';

/** Loss ratio chip colour: green below 35%, yellow up to 60%, red above. */
export function lossRatioTone(value: number): Tone {
  if (value < 35) return 'success';
  if (value <= 60) return 'warning';
  return 'danger';
}

const ACCOUNT_STATUS_TONES: Record<AccountStatus, Tone> = {
  Active: 'success',
  'Under review': 'primary',
  Prospect: 'warning',
};

export function accountStatusTone(status: AccountStatus): Tone {
  return ACCOUNT_STATUS_TONES[status];
}

const WORK_STATUS_TONES: Record<WorkItemStatus, Tone> = {
  New: 'primary',
  'Pending Review': 'warning',
  Completed: 'success',
};

export function workStatusTone(status: WorkItemStatus): Tone {
  return WORK_STATUS_TONES[status];
}
