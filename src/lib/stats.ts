import type { Area, ChecklistEntry } from '../types/game';
import { SECTIONS, SECTION_OF, type SectionId } from './labels';
import { warningPriority } from './priority';

export type Completed = Record<string, number>;

export interface Tally {
  done: number;
  total: number;
  pct: number;
}

export function progressOf(entries: ChecklistEntry[], completed: Completed): Tally {
  const done = entries.filter((e) => e.id in completed).length;
  const total = entries.length;
  return { done, total, pct: total === 0 ? 0 : Math.round((done / total) * 100) };
}

/** What an area's own page lists. Skills are counted on the Skills page instead. */
export const areaProgress = (a: Area, completed: Completed) =>
  progressOf(a.entries.filter((e) => e.category !== 'skill'), completed);

export const sectionProgress = (entries: ChecklistEntry[], completed: Completed) =>
  Object.fromEntries(
    SECTIONS.map((s) => [s.id, progressOf(entries.filter((e) => SECTION_OF[e.category] === s.id), completed)]),
  ) as Record<SectionId, Tally>;

/** Critical and important warnings still open: what the UI counts as "missables". */
export const outstandingWarnings = (entries: ChecklistEntry[], completed: Completed) =>
  entries.filter(
    (e) =>
      e.missability !== 'none' &&
      e.missability !== 'temporary' &&
      warningPriority(e) !== 'optional' &&
      !(e.id in completed),
  );
