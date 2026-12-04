import { type IconName } from '../../shared/ui/icon/icon-name';

export interface NavItem {
  label: string;
  path: string;
  icon: IconName;
}

/** Primary navigation (application config, not domain data). */
export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: 'house' },
  { label: 'Accounts', path: '/accounts', icon: 'database' },
  { label: 'Brokers', path: '/brokers', icon: 'users' },
  { label: 'Submissions', path: '/submissions', icon: 'file-input' },
  { label: 'Organizations', path: '/organizations', icon: 'building-2' },
  { label: 'Goals & Rules', path: '/goals', icon: 'target' },
  { label: 'Admin', path: '/admin', icon: 'key-round' },
];
