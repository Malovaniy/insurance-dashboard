export interface QuickAction {
  label: string;
  path: string;
}

/** Shortcut buttons (navigation config, not domain data). */
export const QUICK_ACTIONS: readonly QuickAction[] = [
  { label: 'New Submission', path: '/submissions' },
  { label: 'Quote Builder', path: '/quotes' },
  { label: 'Risk Models', path: '/risk-models' },
  { label: 'Documents Upload', path: '/documents' },
];
