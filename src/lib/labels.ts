import type { Category, Missability, MissableKind } from '../types/game';

export const CATEGORY_LABEL: Record<Category, string> = {
  treasure: 'Treasure',
  'hidden-item': 'Hidden item',
  'key-item': 'Key item',
  gene: 'Dragon gene',
  master: 'Master',
  skill: 'Enemy skill',
  steal: 'Steal',
  shop: 'Shop',
  fishing: 'Fishing',
  minigame: 'Mini-game',
  sidequest: 'Side quest',
};

/** Checklist sections, in display order. */
export type SectionId = 'genes' | 'items' | 'skills' | 'steals' | 'activities' | 'shops';

export const SECTIONS: { id: SectionId; title: string; categories: Category[] }[] = [
  { id: 'genes', title: 'Dragon genes', categories: ['gene'] },
  { id: 'items', title: 'Treasure', categories: ['treasure', 'hidden-item', 'key-item'] },
  { id: 'skills', title: 'Skills to Examine', categories: ['skill'] },
  { id: 'steals', title: 'Worth stealing', categories: ['steal'] },
  { id: 'activities', title: 'Things to do', categories: ['master', 'fishing', 'minigame', 'sidequest'] },
  { id: 'shops', title: 'Shopping', categories: ['shop'] },
];

export const SECTION_OF = Object.fromEntries(
  SECTIONS.flatMap((s) => s.categories.map((c) => [c, s.id])),
) as Record<Category, SectionId>;

export const MISSABILITY_LABEL: Record<Missability, string> = {
  permanent: 'Permanently missable',
  temporary: 'Returns later',
  none: 'Not missable',
  conditional: 'Conditional',
  unconfirmed: 'Revisit unconfirmed',
};

/** Short badge for the collapsed row. "Unconfirmed" gets none: it would drown out the real warnings. */
export function missableBadge(m: Missability, kind?: MissableKind): string | null {
  if (m === 'none' || m === 'unconfirmed') return null;
  if (m === 'temporary') return 'Returns later';
  if (m === 'conditional') return 'Conditional';
  if (kind === 'steal') return 'One-time steal';
  if (kind === 'pickup') return 'One-time pickup';
  return 'Missable';
}

export const KIND_EXPLAINER: Record<MissableKind, string> = {
  unique: 'There is only one, or very few.',
  pickup: 'This one disappears, but the item turns up elsewhere.',
  steal: 'The boss only appears here. The item turns up elsewhere.',
  event: 'A scene with no lasting reward.',
  opportunity: 'A one-off chance.',
};
