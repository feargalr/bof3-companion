import { useState } from 'react';
import { ALL_ENTRIES, AREA_BY_ID } from '../data';
import { beforeYouLeave } from '../lib/missables';
import { href } from '../lib/router';
import { areaProgress, type Completed } from '../lib/stats';
import type { Area, ChecklistEntry } from '../types/game';

export function BeforeYouLeave({ area, completed }: { area: Area; completed: Completed }) {
  const w = beforeYouLeave(area, ALL_ENTRIES, completed);
  const [showLower, setShowLower] = useState(false);
  const clear = w.count === 0;
  const p = areaProgress(area, completed);
  return (
    <section id="before-you-leave" aria-labelledby="byl-title" className="say">
      <h2 id="byl-title" className={clear ? 'text-good' : 'text-warn'}>
        Before you leave: {clear ? 'ready to go' : 'not yet!'}
      </h2>
      {area.departure && (
        <p className="mt-1 text-ink-2">
          <span className="text-ink-3">Point of no return:</span> {area.departure.trigger}. {area.departure.consequence}
        </p>
      )}
      {clear ? (
        <p className="mt-1">{p.done === p.total ? 'Everything here is done.' : 'Nothing that matters is left behind.'}</p>
      ) : (
        <>
          <List title="Critical" entries={w.critical} areaId={area.id} />
          <List title="Important" entries={w.important} areaId={area.id} />
        </>
      )}
      {w.lower.length > 0 && (
        <>
          <button type="button" className="mt-2 min-h-11 text-ink-2 underline" aria-expanded={showLower} onClick={() => setShowLower(!showLower)}>
            {showLower ? 'Hide' : 'Show'} {w.lower.length} ordinary {w.lower.length === 1 ? 'item' : 'items'}
          </button>
          {showLower && <List entries={w.lower} areaId={area.id} />}
        </>
      )}
    </section>
  );
}

function List({ title, entries, areaId }: { title?: string; entries: ChecklistEntry[]; areaId: string }) {
  if (!entries.length) return null;
  return (
    <div className="mt-2">
      {title && <h3 className="lab">{title}</h3>}
      <ul>
        {entries.map((e) => (
          <li key={e.id}>
            <a href={href({ name: 'area', areaId: e.areaId, entryId: e.id })} className="block py-1.5">
              <span className="underline">{e.name}</span>{' '}
              <span className="text-sm text-ink-3">
                {e.areaId !== areaId ? `${AREA_BY_ID.get(e.areaId)?.location}: ` : ''}
                {e.spot}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
