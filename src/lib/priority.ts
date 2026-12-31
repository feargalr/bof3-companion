import type { ChecklistEntry, WarningPriority } from '../types/game';

/**
 * How loud a Before You Leave warning is. An explicit `priority` wins;
 * otherwise it follows the consequence of missing the entry.
 */
export function warningPriority(e: ChecklistEntry): WarningPriority {
  if (e.priority) return e.priority;
  if (e.category === 'gene') return 'critical';
  if (e.missability !== 'permanent' && e.missability !== 'conditional') return 'optional';
  if (e.missableKind === 'unique') return 'critical';
  if (e.missableKind === 'event' || e.missableKind === 'opportunity') return 'important';
  return 'optional';
}

export const PRIORITY_LABEL: Record<WarningPriority, string> = {
  critical: 'Critical',
  important: 'Important',
  optional: 'Lower priority',
};
