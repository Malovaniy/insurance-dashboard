export interface InsightPanel {
  id: string;
  label: string;
}

export interface InsightGroup {
  id: string;
  label: string;
  panels: InsightPanel[];
}

/** Side navigation of the Account Details block. Only Winnability has content in scope. */
export const INSIGHT_GROUPS: InsightGroup[] = [
  {
    id: 'decision-support',
    label: 'Decision Support',
    panels: [
      { id: 'winnability', label: 'Winnability' },
      { id: 'exposure-review', label: 'Exposure Review & Suggested Coverage' },
      { id: 'portfolio-strategy', label: 'Portfolio Strategy Alignment' },
      { id: 'broker-analytics', label: 'Broker Analytics' },
    ],
  },
  {
    id: 'risk-assessment',
    label: 'Risk Assessment',
    panels: [
      { id: 'loss-runs', label: 'Loss Runs' },
      { id: 'cat-exposure', label: 'Catastrophe Exposure' },
      { id: 'claims-history', label: 'Claims History' },
      { id: 'safety-programs', label: 'Safety Programs' },
      { id: 'fleet-analysis', label: 'Fleet Analysis' },
      { id: 'financial-strength', label: 'Financial Strength' },
    ],
  },
  {
    id: 'documents',
    label: 'Documents and Compliance',
    panels: [
      { id: 'submission-documents', label: 'Submission Documents' },
      { id: 'inspection-reports', label: 'Inspection Reports' },
    ],
  },
];

export const DEFAULT_PANEL = 'winnability';
