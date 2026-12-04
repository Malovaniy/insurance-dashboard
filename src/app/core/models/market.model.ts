export interface NewsItem {
  id: number;
  title: string;
  source: string;
  severity: 'high' | 'medium' | 'low';
  publishedAt: string;
}

export interface PortfolioGoals {
  lossRatio: { value: number; target: number; delta: number };
  renewalRetention: { value: number; targetMin: number; targetMax: number };
  newBusiness: { value: number; target: number };
  annualGwp: { value: number; target: number };
}
