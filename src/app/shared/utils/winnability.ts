export type WinnabilityLabel = 'Very Strong' | 'Strong' | 'Medium' | 'Weak';

export interface WinnabilityLevel {
  label: WinnabilityLabel;
  /** 1 (weak) … 4 (very strong); drives the filled dots. */
  rank: 1 | 2 | 3 | 4;
}

/** Maps a 0–100 winnability score to the label used across the UI. */
export function winnabilityLevel(score: number): WinnabilityLevel {
  if (score >= 80) return { label: 'Very Strong', rank: 4 };
  if (score >= 70) return { label: 'Strong', rank: 3 };
  if (score >= 50) return { label: 'Medium', rank: 2 };
  return { label: 'Weak', rank: 1 };
}
