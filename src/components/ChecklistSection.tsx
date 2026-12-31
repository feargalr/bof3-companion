import { progressStore } from '../lib/progress';
import { progressOf, type Completed } from '../lib/stats';
import type { ChecklistEntry } from '../types/game';
import { EntryRow } from './EntryRow';
import { Plate } from './ui';

interface Props {
  sectionKey: string;
  title: string;
  entries: ChecklistEntry[];
  completed: Completed;
  collapsed: boolean;
  hideCompleted: boolean;
  spoilersAllowed: boolean;
  highlightId?: string;
}

export function ChecklistSection({ sectionKey, title, entries, completed, collapsed, hideCompleted, spoilersAllowed, highlightId }: Props) {
  const t = progressOf(entries, completed);
  // A linked entry always opens its section.
  const open = !collapsed || entries.some((e) => e.id === highlightId);
  const visible = entries.filter((e) => !hideCompleted || !(e.id in completed) || e.id === highlightId);
  const panelId = `section-${sectionKey}`;
  return (
    <section className={`win ${open ? 'pb-1' : 'pb-0'}`} aria-label={title}>
      <Plate>
        <h2 className="flex-1">
          <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => progressStore.setCollapsed(sectionKey, open)}>
            {title}
            <span>
              {t.done}/{t.total}
              <span aria-hidden="true" className="ml-2 inline-block w-3">
                {open ? '-' : '+'}
              </span>
            </span>
          </button>
        </h2>
      </Plate>
      {open && (
        <div id={panelId} className="-mt-2">
          {visible.length === 0 ? (
            <p className="py-3 text-ink-2">All done. Finished entries are hidden.</p>
          ) : (
            <ul className="rows -ml-2">
              {visible.map((e) => (
                <EntryRow key={`${e.id}${e.id === highlightId ? ':linked' : ''}`} entry={e} completed={completed} spoilersAllowed={spoilersAllowed} highlight={e.id === highlightId} />
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
