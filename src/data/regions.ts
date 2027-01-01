/** Regions of the world map, in the order you first reach them. */
export const REGIONS = [
  { id: 'dauna', name: 'Dauna Hills' },
  { id: 'yraall', name: 'Yraall Region' },
] as const;

export type RegionId = (typeof REGIONS)[number]['id'];

export const REGION_NAME = Object.fromEntries(REGIONS.map((r) => [r.id, r.name])) as Record<RegionId, string>;
