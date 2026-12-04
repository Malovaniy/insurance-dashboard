import { type IconName } from '../ui/icon/icon-name';

export type LobColor = 'blue' | 'green' | 'violet' | 'yellow' | 'red';

export interface LobAppearance {
  icon: IconName;
  color: LobColor;
}

const LOB_APPEARANCE: Record<string, LobAppearance> = {
  'Marine Cargo': { icon: 'ship', color: 'blue' },
  'General Liability': { icon: 'shield-check', color: 'green' },
  'Workers Comp': { icon: 'shield-user', color: 'violet' },
  Property: { icon: 'building', color: 'yellow' },
  Umbrella: { icon: 'umbrella', color: 'red' },
  'D&O Liability': { icon: 'briefcase', color: 'blue' },
  'Cyber Liability': { icon: 'lock', color: 'violet' },
  'Medical Malpractice': { icon: 'stethoscope', color: 'green' },
  'Environmental Liability': { icon: 'leaf', color: 'green' },
  'Product Liability': { icon: 'package', color: 'yellow' },
};

const FALLBACK: LobAppearance = { icon: 'layers', color: 'blue' };

/** Icon and accent colour for a line of business (policy cards and tables). */
export function lobAppearance(lob: string): LobAppearance {
  return LOB_APPEARANCE[lob] ?? FALLBACK;
}
