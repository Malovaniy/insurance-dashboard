export const WORK_QUEUES = ['assigned', 'pending', 'referrals'] as const;
export type WorkQueueId = (typeof WORK_QUEUES)[number];

export type WorkItemStatus = 'New' | 'Pending Review' | 'Completed';

export interface WorkItem {
  id: number;
  queue: WorkQueueId;
  originator: string;
  accountId: number;
  account: string;
  line: string;
  type: string;
  status: WorkItemStatus;
  priority: 'High' | 'Medium' | 'Low';
  created: string;
  due: string;
}
