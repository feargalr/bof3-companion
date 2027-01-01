import type { Area, ChecklistEntry, Part } from '../types/game';
import { childhoodAreas } from './childhood';
import { wyndiaAreas } from './wyndia';

export const PARTS: Part[] = [
  { number: 1, title: 'Childhood', areas: [...childhoodAreas, ...wyndiaAreas], available: true },
  { number: 2, title: 'Later', areas: [], available: false },
];

/** Every area in play order. */
export const ALL_AREAS: Area[] = PARTS.filter((p) => p.available).flatMap((p) => p.areas);
export const ALL_ENTRIES: ChecklistEntry[] = ALL_AREAS.flatMap((a) => a.entries);

export const AREA_BY_ID = new Map(ALL_AREAS.map((a) => [a.id, a]));
export const ENTRY_BY_ID = new Map(ALL_ENTRIES.map((e) => [e.id, e]));

/** The checklist entry that stands for each gene, for those the guide has reached. */
export const GENE_ENTRY = new Map(ALL_ENTRIES.filter((e) => e.gene).map((e) => [e.gene!, e]));

/** Play-order index (0-based) used for spoiler gating and previous/next. */
export const AREA_INDEX = new Map(ALL_AREAS.map((a, i) => [a.id, i]));

export const getArea = (id: string | undefined): Area | undefined => (id ? AREA_BY_ID.get(id) : undefined);

/** Where the written guide stops. */
export const COVERAGE = 'the opening to the foot of Mt. Boumore';
