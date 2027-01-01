import { useEffect } from 'react';
import { EntryRow } from '../components/EntryRow';
import { Bar, Plate, Win } from '../components/ui';
import { ALL_ENTRIES, AREA_INDEX } from '../data';
import { CHARACTER_BY_ID, MASTERS } from '../data/party';
import { REGIONS } from '../data/regions';
import { useProgress } from '../lib/progress';
import { href } from '../lib/router';
import { regionOf, skillsIn, whereText } from '../lib/skills';
import { isAreaRevealed } from '../lib/spoilers';
import { progressOf } from '../lib/stats';

const SKILLS = ALL_ENTRIES.filter((e) => e.category === 'skill');

export function SkillsPage({ entryId }: { entryId?: string }) {
  const state = useProgress();
  const { completed, learned, settings } = state;
  const revealed = (areaId: string) => isAreaRevealed(AREA_INDEX.get(areaId)!, state);
  // Following a link to a skill shows it, however far ahead it is.
  const shown = SKILLS.filter((e) => revealed(e.areaId) || e.id === entryId);
  const ahead = SKILLS.length - shown.length;
  const t = progressOf(shown, completed);

  useEffect(() => {
    if (!entryId) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [entryId]);

  return (
    <div className="grid gap-4">
      <Win>
        <h1>Skills</h1>
        <p className="text-ink-2">
          Enemies teach skills when you watch them. Choose Examine in battle and wait for the enemy to use the skill. It can take a
          few tries, and only one party member can learn each one.
        </p>
        <p className="mt-2 text-ink-2">You can move a skill to someone else later, for one Skill Ink.</p>
        <p className="mt-2 flex items-center gap-3">
          <Bar pct={t.pct} label="Enemy skills learned" />
          <span className="px text-gold">
            {t.done}/{t.total}
          </span>
        </p>
      </Win>

      {REGIONS.map((region) => {
        const skills = skillsIn(region.id, shown);
        const masters = MASTERS.filter((m) => regionOf(m.fromArea) === region.id && revealed(m.fromArea));
        if (!skills.length && !masters.length) return null;
        const p = progressOf(skills, completed);
        const visible = skills.filter((e) => !settings.hideCompleted || !(e.id in completed) || e.id === entryId);
        return (
          <section key={region.id} className="win pb-1" aria-label={region.name}>
            <Plate title={region.name} right={skills.length ? `${p.done}/${p.total}` : undefined} />
            {skills.length > 0 && (
              <>
                <h3 className="lab">From enemies</h3>
                {visible.length === 0 && <p className="py-2 text-ink-2">All learned. Finished entries are hidden.</p>}
                <ul className="rows -ml-2">
                  {visible.map((e) => (
                    <EntryRow
                      key={`${e.id}${e.id === entryId ? ':linked' : ''}`}
                      entry={e}
                      completed={completed}
                      spoilersAllowed={settings.spoilers === 'all'}
                      highlight={e.id === entryId}
                      subtitle={whereText(e, region.id, revealed)}
                    />
                  ))}
                </ul>
              </>
            )}
            {masters.map((m) => (
              <div key={m.id} className="mt-3">
                <h3 className="lab">From {m.name}</h3>
                <ul className="rows">
                  {m.skills.map((s) => {
                    const who = learned[s.id];
                    return (
                      <li key={s.id} className="flex justify-between gap-3 py-2">
                        <span>
                          <span className={`px ${who ? 'text-ink-3' : 'text-white'}`}>{s.name}</span>
                          <span className="block text-sm text-ink-3">{s.what}</span>
                        </span>
                        <span className={`px shrink-0 ${who ? 'text-good' : 'text-ink-2'}`}>
                          {who ? CHARACTER_BY_ID.get(who)!.name : `${s.levels} ${s.levels === 1 ? 'level' : 'levels'}`}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <a href={href({ name: 'party' })} className="inline-block min-h-11 py-2 text-gold underline">
                  Track masters on the Party page
                </a>
              </div>
            ))}
          </section>
        );
      })}
      {ahead > 0 && (
        <p className="say">
          {ahead} more {ahead === 1 ? 'skill is' : 'skills are'} waiting further along the story.
        </p>
      )}
    </div>
  );
}
