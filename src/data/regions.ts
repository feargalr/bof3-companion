/** Background and frame style, defined in index.css. Regions without one use the original wood and olive metal. */
export type Look = 'wyndia' | 'wyndia-east';

/** Regions of the world map, in the order you first reach them. */
export const REGIONS = [
  { id: 'dauna', name: 'Dauna Hills' },
  { id: 'yraall', name: 'Yraall Region' },
  { id: 'central-wyndia', name: 'Central Wyndia', look: 'wyndia' },
  { id: 'eastern-wyndia', name: 'Eastern Wyndia', look: 'wyndia-east' },
] as const satisfies { id: string; name: string; look?: Look }[];

export type RegionId = (typeof REGIONS)[number]['id'];

export const REGION_NAME = Object.fromEntries(REGIONS.map((r) => [r.id, r.name])) as Record<RegionId, string>;

export const REGION_LOOK = new Map<RegionId, Look | undefined>(REGIONS.map((r) => [r.id, 'look' in r ? r.look : undefined]));
