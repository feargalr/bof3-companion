import { useEffect, useState } from 'react';
import { BeforeYouLeave } from '../components/BeforeYouLeave';
import { BossCard } from '../components/BossCard';
import { ChecklistSection } from '../components/ChecklistSection';
import { GeneStrip } from '../components/GeneStrip';
import { PartyStrip } from '../components/PartyStrip';
import { Bar, Picture, Plate, Win } from '../components/ui';
import { ALL_AREAS, ALL_ENTRIES, AREA_INDEX, COVERAGE, getArea } from '../data';
import { REGION_LOOK, REGION_NAME } from '../data/regions';
import { SECTIONS } from '../lib/labels';
import { beforeYouLeave } from '../lib/missables';
import { progressStore, useProgress } from '../lib/progress';
import { entryHref, href } from '../lib/router';
import { skillsAt } from '../lib/skills';
import { genesUnlocked, isAreaRevealed, shownLocation } from '../lib/spoilers';
import { areaProgress, type Completed } from '../lib/stats';
import type { Area } from '../types/game';

export function AreaPage({ areaId, entryId }: { areaId: string; entryId?: string }) {
  const state = useProgress();
  const area = getArea(areaId);
  const index = area ? AREA_INDEX.get(area.id)! : -1;
  const [revealAnyway, setRevealAnyway] = useState(false);
  const revealed = area ? isAreaRevealed(index, state) || revealAnyway : false;

  // Opening an area makes it current and moves the spoiler horizon.
  useEffect(() => {
    if (area && revealed) progressStore.visitArea(area.id, index);
  }, [area, index, revealed]);

  useEffect(() => {
    if (!entryId) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [areaId, entryId]);

  if (!area) {
    return (
      <Win>
        <p>That area doesn't exist.</p>
        <a className="btn mt-3" href={href({ name: 'journey' })}>
          Back to Journey
        </a>
      </Win>
    );
  }

  const prev = ALL_AREAS[index - 1];
  const next = ALL_AREAS[index + 1];
  const p = areaProgress(area, state.completed);

  if (!revealed) {
    return (
      <Win>
        <h1>{shownLocation(area, index, state)}</h1>
        <p className="mt-1">This is further ahead than you've been, so its details are hidden.</p>
        <button type="button" className="btn mt-3" onClick={() => setRevealAnyway(true)}>
          Show anyway
        </button>
      </Win>
    );
  }

  const left = beforeYouLeave(area, ALL_ENTRIES, state.completed).count;
  const { hideCompleted, spoilers } = state.settings;

  const sky = !area.image && REGION_LOOK.get(area.region);

  return (
    <div className="grid gap-4">
      <header className={`win ${area.image || sky ? 'shot' : ''}`}>
        <Picture id={area.image?.imageId} />
        {sky && <div className="sky" aria-hidden="true" />}
        <div>
          <p className="text-ink-3">
            {REGION_NAME[area.region]}: {area.chapter}
          </p>
          <h1>{area.location}</h1>
          <p className="px text-gold">{area.visit}</p>
          <p className="mt-2 text-ink-2">{area.summary}</p>
          <p className="mt-2 flex items-center gap-3">
            <Bar pct={p.pct} label={`${area.location} completion`} />
            <span className="px text-gold">
              {p.done}/{p.total}
            </span>
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-x-4">
            <button
              type="button"
              role="switch"
              aria-checked={hideCompleted}
              onClick={() => progressStore.updateSettings({ hideCompleted: !hideCompleted })}
              className="min-h-11 underline"
            >
              {hideCompleted ? 'Show finished entries' : 'Hide finished entries'}
            </button>
            {left > 0 && (
              <button
                type="button"
                className="min-h-11 text-warn underline"
                onClick={() => document.getElementById('before-you-leave')?.scrollIntoView()}
              >
                {left} to get before you go
              </button>
            )}
          </p>
        </div>
      </header>

      <Lore key={area.id} area={area} spoilersAllowed={state.settings.spoilers === 'all'} />

      <Route area={area} shown={!!state.routesShown[area.id]} />
      <Scenes area={area} />

      {genesUnlocked(state) && <GeneStrip state={state} />}

      {area.party.length > 0 && <PartyStrip ids={area.party} state={state} />}

      <SkillsHere area={area} completed={state.completed} />

      {SECTIONS.filter((s) => s.id !== 'skills').map((s) => {
        const entries = area.entries.filter((e) => s.categories.includes(e.category));
        const key = `${area.id}:${s.id}`;
        return (
          entries.length > 0 && (
            <ChecklistSection
              key={key}
              sectionKey={key}
              title={s.title}
              entries={entries}
              completed={state.completed}
              collapsed={!!state.collapsed[key]}
              hideCompleted={hideCompleted}
              spoilersAllowed={spoilers === 'all'}
              highlightId={entryId}
            />
          )
        );
      })}

      {area.bosses ? (
        <BossCard bosses={area.bosses} level={area.level} />
      ) : (
        area.level && (
          <Win title="Suggested level">
            <p>{area.level}</p>
          </Win>
        )
      )}

      {area.tips && (
        <Win title="Good to know">
          <ul className="tags grid-cols-1! gap-2! mt-0!">
            {area.tips.map((t) => (
              <li key={t} className="flex items-baseline">
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </Win>
      )}

      <BeforeYouLeave area={area} completed={state.completed} />

      <nav aria-label="Areas" className="grid grid-cols-2 gap-3">
        {prev ? (
          <a href={href({ name: 'area', areaId: prev.id })} className="btn">
            Back
          </a>
        ) : (
          <span />
        )}
        {next && (
          <a href={href({ name: 'area', areaId: next.id })} className="btn main">
            Next: {next.location === area.location ? next.visit : shownLocation(next, index + 1, state)}
          </a>
        )}
      </nav>
      {!next && (
        <p className="say">
          That's as far as the guide goes for now. It covers {COVERAGE}, and the next chapter is still to be written.
        </p>
      )}
    </div>
  );
}

/** The walkthrough steps, folded away until asked for. */
function Route({ area, shown }: { area: Area; shown: boolean }) {
  return (
    <section className={`win ${shown ? '' : 'pb-0'}`} aria-label="What to do">
      <Plate>
        <h2 className="flex-1">
          <button type="button" aria-expanded={shown} aria-controls="route" onClick={() => progressStore.setRouteShown(area.id, !shown)}>
            What to do
            <span>{shown ? 'Hide' : 'Show'}</span>
          </button>
        </h2>
      </Plate>
      {shown && (
        <ol id="route" className="grid gap-2">
          {area.route.map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="px w-5 shrink-0 pt-px text-right text-gold">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/** Names the skills on offer here; the ticks live on the Skills page. */
function SkillsHere({ area, completed }: { area: Area; completed: Completed }) {
  const skills = skillsAt(area.id, ALL_ENTRIES.filter((e) => e.category === 'skill'));
  if (!skills.length) return null;
  return (
    <Win title="Skills to learn here" right={`${skills.filter((e) => e.id in completed).length}/${skills.length}`}>
      <ul className="flex flex-wrap gap-2">
        {skills.map((e) => (
          <li key={e.id}>
            <a href={entryHref(e)} className={`tab ${e.id in completed ? 'text-good!' : 'text-white!'}`}>
              {e.name}
              {e.id in completed && <span className="sr-only"> (learned)</span>}
            </a>
          </li>
        ))}
      </ul>
    </Win>
  );
}

function Scenes({ area }: { area: Area }) {
  if (!area.scenes) return null;
  return (
    <Win title="Scenes">
      <div className={`grid gap-3 ${area.scenes.length > 1 ? 'grid-cols-2' : ''}`}>
        {area.scenes.map((s) => (
          <figure key={s.imageId}>
            <Picture id={s.imageId} className="pf h-auto w-full" />
            <figcaption className="mt-1.5 text-sm text-ink-2">{s.caption}</figcaption>
          </figure>
        ))}
      </div>
    </Win>
  );
}

function Lore({ area, spoilersAllowed }: { area: Area; spoilersAllowed: boolean }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <Win title="Lore">
      <div className="grid gap-3">
        {area.lore.map((t) => (
          <p key={t}>{t}</p>
        ))}
        {area.loreLater &&
          (spoilersAllowed || revealed ? (
            <div className="recline grid gap-3">
              <h3 className="text-warn">What you learn later</h3>
              {area.loreLater.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          ) : (
            <button type="button" className="btn justify-self-start" onClick={() => setRevealed(true)}>
              Deeper history (story spoilers)
            </button>
          ))}
      </div>
    </Win>
  );
}
