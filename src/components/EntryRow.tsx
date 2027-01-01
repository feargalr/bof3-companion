import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AREA_BY_ID, ENTRY_BY_ID } from '../data';
import { SOURCES } from '../data/sources';
import { CATEGORY_LABEL, KIND_EXPLAINER, MISSABILITY_LABEL } from '../lib/labels';
import { PRIORITY_LABEL, warningPriority } from '../lib/priority';
import { progressStore } from '../lib/progress';
import { entryHref } from '../lib/router';
import type { Completed } from '../lib/stats';
import type { ChecklistEntry } from '../types/game';
import { CheckBox, MissableBadge } from './ui';

interface Props {
  entry: ChecklistEntry;
  completed: Completed;
  spoilersAllowed: boolean;
  highlight?: boolean;
  /** Name the area too (search results). */
  showArea?: boolean;
  /** Replaces the usual line under the name. */
  subtitle?: string;
}

const VERIFICATION_TEXT = {
  verified: 'Cross-checked',
  'single-source': 'One guide only',
  conflicting: 'Guides disagree',
} as const;

export function EntryRow({ entry, completed, spoilersAllowed, highlight, showArea, subtitle }: Props) {
  const [open, setOpen] = useState(!!highlight);
  const [revealed, setRevealed] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  const done = entry.id in completed;
  const detailsId = `details-${entry.id}`;
  const area = AREA_BY_ID.get(entry.areaId);

  useEffect(() => {
    if (highlight) ref.current?.scrollIntoView({ block: 'center' });
  }, [highlight]);

  return (
    <li ref={ref} id={`entry-${entry.id}`} className={highlight ? 'outline-2 outline-gold' : ''}>
      <div className="flex items-start gap-1 py-1">
        <CheckBox checked={done} onChange={(v) => progressStore.setDone(entry.id, v)} label={entry.name} />
        <button
          type="button"
          className="flex min-h-11 min-w-0 flex-1 items-center gap-2 text-left"
          aria-expanded={open}
          aria-controls={detailsId}
          onClick={() => setOpen(!open)}
        >
          <span className="min-w-0 flex-1">
            <span className={`px block ${done ? 'text-ink-3' : 'text-white'}`}>{entry.name}</span>
            <span className="block text-sm text-ink-3">
              {subtitle ?? `${showArea && area ? `${area.location}: ` : ''}${entry.spot ?? CATEGORY_LABEL[entry.category]}`}
            </span>
            {!done && <MissableBadge missability={entry.missability} kind={entry.missableKind} />}
          </span>
          <span aria-hidden="true" className="px w-5 shrink-0 text-center text-ink-3">
            {open ? '-' : '+'}
          </span>
        </button>
      </div>

      {open && (
        <div id={detailsId} className="space-y-2 pr-1 pb-3 pl-12 text-ink-2">
          <p>{entry.description}</p>
          {entry.locationDetails && <Detail label="Where">{entry.locationDetails}</Detail>}
          {(entry.requirements || entry.requires) && (
            <Detail label="Needs">
              <ul>
                {entry.requirements?.map((r) => <li key={r}>{r}</li>)}
                {entry.requires?.map((r) => {
                  const dep = ENTRY_BY_ID.get(r);
                  return (
                    dep && (
                      <li key={r}>
                        <a className="underline" href={entryHref(dep)}>
                          {dep.name}
                        </a>{' '}
                        <span className={r in completed ? 'text-good' : 'text-lab'}>{r in completed ? '(done)' : '(not yet)'}</span>
                      </li>
                    )
                  );
                })}
              </ul>
            </Detail>
          )}
          {entry.missability !== 'none' && (
            <Detail label={MISSABILITY_LABEL[entry.missability]}>
              {entry.lastOpportunity && <>{entry.lastOpportunity}. </>}
              {entry.missability === 'unconfirmed'
                ? "The guides don't say whether you can come back for this, so take it now."
                : entry.missableKind && KIND_EXPLAINER[entry.missableKind]}{' '}
              {entry.missability === 'temporary' && 'You will be away from this region for a long while.'}{' '}
              <span className="text-ink-3">{PRIORITY_LABEL[warningPriority(entry)]}.</span>
            </Detail>
          )}
          {entry.caveats?.map((c) => (
            <Detail key={c} label="Note">
              {c}
            </Detail>
          ))}
          {entry.spoilerText &&
            (spoilersAllowed || revealed ? (
              <Detail label="Spoiler">{entry.spoilerText}</Detail>
            ) : (
              <button type="button" className="btn" onClick={() => setRevealed(true)}>
                Show spoiler
              </button>
            ))}
          <p className="text-sm text-ink-3">
            {VERIFICATION_TEXT[entry.verification]}: {entry.sources.map((s) => SOURCES[s].author).join(', ')}
          </p>
          {showArea && (
            <a href={entryHref(entry)} className="inline-block py-1 text-gold underline">
              {entry.category === 'skill' ? 'Open in skills' : 'Open in checklist'}
            </a>
          )}
        </div>
      )}
    </li>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <span className="lab block">{label}</span>
      {children}
    </div>
  );
}
