import { useDeferredValue, useMemo, useState } from 'react';
import { EntryRow } from '../components/EntryRow';
import { Win } from '../components/ui';
import { ALL_AREAS, AREA_INDEX } from '../data';
import { SECTIONS, type SectionId } from '../lib/labels';
import { useProgress } from '../lib/progress';
import { href } from '../lib/router';
import { buildIndex, search, searchAreas } from '../lib/search';
import { genesUnlocked, isAreaRevealed } from '../lib/spoilers';

const INDEX = buildIndex(ALL_AREAS);
const TRY = ['Skill Ink', 'Silver Knife', 'Power Food', 'Influence', 'Mygas'];

export function SearchPage({ initialQuery = '' }: { initialQuery?: string }) {
  const state = useProgress();
  const [q, setQ] = useState(initialQuery);
  const [section, setSection] = useState<SectionId | ''>('');
  const [todo, setTodo] = useState(false);
  const [showAhead, setShowAhead] = useState(false);
  const query = useDeferredValue(q);
  const active = query.trim() !== '' || section !== '' || todo;

  const { shown, ahead } = useMemo(() => {
    const all = active ? search(INDEX, query, { section: section || undefined, status: todo ? 'todo' : undefined }, state.completed) : [];
    const visible = showAhead ? all : all.filter((r) => isAreaRevealed(AREA_INDEX.get(r.area.id)!, state));
    return { shown: visible, ahead: all.length - visible.length };
  }, [active, query, section, todo, showAhead, state]);

  const areas = searchAreas(ALL_AREAS, query).filter(({ area }) => isAreaRevealed(AREA_INDEX.get(area.id)!, state));

  return (
    <div className="pt-safe grid gap-4">
      <Win>
        <h1 className="mb-2">Search</h1>
        <input
          type="search"
          autoComplete="off"
          enterKeyHint="search"
          aria-label="Search the guide"
          placeholder="Items, skills, places"
          className="inp"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="mt-3 flex gap-3">
          <select className="inp" aria-label="Type" value={section} onChange={(e) => setSection(e.target.value as SectionId | '')}>
            <option value="">Every type</option>
            {SECTIONS.filter((s) => (s.id !== 'genes' || genesUnlocked(state)) && INDEX.some((r) => s.categories.includes(r.entry.category))).map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
          <button type="button" className="tab shrink-0" aria-pressed={todo} onClick={() => setTodo(!todo)}>
            Not done
          </button>
        </div>
        {!active && (
          <div className="mt-3 flex flex-wrap gap-2">
            {TRY.map((s) => (
              <button key={s} type="button" className="slot min-h-11 px-3" onClick={() => setQ(s)}>
                {s}
              </button>
            ))}
          </div>
        )}
      </Win>
      {areas.length > 0 && (
        <Win title="Places">
          <ul className="grid gap-2">
            {areas.map(({ area }) => (
              <li key={area.id}>
                <a href={href({ name: 'area', areaId: area.id })} className="block py-1 underline">
                  {area.location}: {area.visit}
                </a>
              </li>
            ))}
          </ul>
        </Win>
      )}
      {active && (
        <Win title="Results" right={shown.length} className="pb-1">
          <div aria-live="polite">
            {shown.length === 0 && <p className="pb-2">Nothing found{ahead > 0 ? ' in the places you have reached' : ''}.</p>}
            {ahead > 0 && (
              <button type="button" className="min-h-11 text-ink-2 underline" onClick={() => setShowAhead(true)}>
                Show {ahead} more from places ahead of you
              </button>
            )}
          </div>
          <ul className="rows -ml-2">
            {shown.map(({ entry }) => (
              <EntryRow key={entry.id} entry={entry} completed={state.completed} spoilersAllowed={state.settings.spoilers === 'all'} showArea />
            ))}
          </ul>
        </Win>
      )}
    </div>
  );
}
