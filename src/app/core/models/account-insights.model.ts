export interface Performance {
  accountId: number;
  lossRatioTarget: number;
  premiumGrowth: number;
  premiumActual: number;
  premiumTarget: number;
  lossRatioHistory: { month: string; value: number }[];
}

export interface WinnabilityFactor {
  label: string;
  /** Signed percentage points. */
  impact: number;
}

export interface Winnability {
  accountId: number;
  score: number;
  history: { month: string; score: number }[];
  marketAverage: number;
  topCompetitor: number;
  increasing: WinnabilityFactor[];
  decreasing: WinnabilityFactor[];
}

export interface Recommendation {
  id: number;
  accountId: number;
  title: string;
  description: string;
  applied: boolean;
}

export interface AttentionItem {
  id: number;
  accountId: number;
  title: string;
  detail: string;
  linkLabel: string;
}

export interface ComplianceItem {
  key: string;
  label: string;
  done: boolean;
}

export interface Compliance {
  accountId: number;
  items: ComplianceItem[];
}

export interface MessageReply {
  id: number;
  author: string;
  body: string;
  sentAt: string;
}

export const MESSAGE_STATUSES = ['new', 'read', 'responded'] as const;
export type MessageStatus = (typeof MESSAGE_STATUSES)[number];

export interface Message {
  id: number;
  accountId: number;
  subject: string;
  author: string;
  sentAt: string;
  body: string;
  attachments: number;
  status: MessageStatus;
  replies: MessageReply[];
}

/** Everything the account page shows besides policies and messages, loaded in one go. */
export interface AccountInsights {
  performance: Performance;
  winnability: Winnability;
  compliance: Compliance;
  attention: AttentionItem[];
  recommendations: Recommendation[];
}
