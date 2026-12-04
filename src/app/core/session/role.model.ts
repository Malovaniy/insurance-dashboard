export const ROLES = ['underwriter', 'viewer'] as const;

/** Mock roles: underwriters can edit, viewers are read-only. */
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  underwriter: 'Underwriter',
  viewer: 'Viewer',
};

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}
