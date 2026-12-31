import type { Area, ChecklistEntry } from '../types/game';
import { warningPriority } from './priority';
import type { Completed } from './stats';

export interface DepartureWarning {
  critical: ChecklistEntry[];
  important: ChecklistEntry[];
  /** Common pickups, replaceable steals and anything whose later availability isn't documented. */
  lower: ChecklistEntry[];
  /** critical + important: the number shown as "missables left". */
  count: number;
}

/** Does leaving `area` close this entry? */
export const closesWith = (e: ChecklistEntry, area: Area) => (e.closesWithArea ?? e.areaId) === area.id;

/** What to finish before leaving `area`, grouped by how much it matters. */
export function beforeYouLeave(area: Area, all: ChecklistEntry[], completed: Completed): DepartureWarning {
  const w: DepartureWarning = { critical: [], important: [], lower: [], count: 0 };
  for (const e of all) {
    if (!closesWith(e, area) || e.missability === 'none' || e.id in completed) continue;
    // Content that comes back later is never more than a gentle reminder.
    const p = e.missability === 'temporary' ? 'optional' : warningPriority(e);
    (p === 'critical' ? w.critical : p === 'important' ? w.important : w.lower).push(e);
  }
  w.count = w.critical.length + w.important.length;
  return w;
}
