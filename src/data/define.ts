import type { Area, ChecklistEntry, Missability, SourceId, Verification } from '../types/game';

/** Entry as written in a data file: the ID prefix, area and common fields are filled in. */
export type EntryInput = Omit<ChecklistEntry, 'id' | 'areaId' | 'missability' | 'verification' | 'sources'> & {
  /** Short slug, unique within the area; becomes part of the stable ID. */
  slug: string;
  missability?: Missability;
  /** Defaults to verified with two or more sources, single-source with one. */
  verification?: Verification;
  sources: SourceId[];
};

export function defineArea(
  meta: Omit<Area, 'entries' | 'part'>,
  defaults: Pick<ChecklistEntry, 'missability' | 'missableKind' | 'lastOpportunity'>,
  entries: EntryInput[],
): Area {
  const part = 1;
  return {
    ...meta,
    part,
    entries: entries.map(({ slug, ...e }) => ({
      ...(e.missability === undefined ? defaults : {}),
      ...e,
      id: `p${part}.${meta.id}.${slug}`,
      areaId: meta.id,
      missability: e.missability ?? defaults.missability,
      verification: e.verification ?? (e.sources.length > 1 ? 'verified' : 'single-source'),
    })),
  };
}
