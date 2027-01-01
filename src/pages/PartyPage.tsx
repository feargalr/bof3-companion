import { useState } from 'react';
import { Bar, Lab, Picture, Win } from '../components/ui';
import { AREA_BY_ID, AREA_INDEX } from '../data';
import { CHARACTERS, MASTERS, MASTER_BY_ID, type Character, type Master } from '../data/party';
import { currentStep, hasLeft, recommendedMaster } from '../lib/builds';
import { progressStore, useProgress, type ProgressState } from '../lib/progress';
import { isAreaRevealed } from '../lib/spoilers';
import { MAX_LEVEL, levels, levelsTrained, masterOf, nextSkill, readySkills, skillState } from '../lib/training';
import type { MasterId } from '../types/game';

export function PartyPage() {
  const state = useProgress();
  const reached = (areaId: string) => isAreaRevealed(AREA_INDEX.get(areaId)!, state);
  const [showGone, setShowGone] = useState(false);
  const met = CHARACTERS.filter((c) => reached(c.joins));
  const gone = met.filter((c) => hasLeft(c, state.lastAreaId));
  const characters = met.filter((c) => showGone || !gone.includes(c));
  // A master someone already trains with stays visible whatever the spoiler setting.
  const masters = MASTERS.filter((m) => reached(m.fromArea) || CHARACTERS.some((c) => state.party[c.id].master === m.id));

  const stayingLow = characters.some((c) => currentStep(c.builds[state.party[c.id].build], state.lastAreaId).levels === 'low');

  return (
    <div className="grid gap-4">
      <Win>
        <h1>Party and masters</h1>
        <p className="text-ink-2">
          {masters.length
            ? 'Set levels to match your game and raise them as you go. The app counts what each master owes you.'
            : 'Set levels to match your game. The first master appears a little further into the story.'}
        </p>
      </Win>
      {characters.map((c, i) => (
        <CharacterCard key={c.id} c={c} number={i + 1} masters={masters} state={state} />
      ))}
      {gone.length > 0 && (
        <div className="say">
          <p>{gone.map((c) => c.name).join(' and ')} left the party. Skills they learned are in your skill notes, and a Skill Ink gives one to somebody else.</p>
          <button type="button" className="min-h-11 text-left text-ink-2 underline" aria-expanded={showGone} onClick={() => setShowGone(!showGone)}>
            {showGone ? 'Hide them' : 'Show them'}
          </button>
        </div>
      )}
      {stayingLow && <StayingLow />}
      {masters.map((m) => (
        <Win key={m.id} title={m.name} right="Master">
          <p>
            <Lab>Where</Lab> {m.where}
          </p>
          <p className="mt-1">
            <Lab>Asks for</Lab> {m.price}
          </p>
          <Mods m={m} />
          <ul className="rows mt-2">
            {m.skills.map((s) => (
              <li key={s.id} className="flex justify-between gap-3 py-1.5">
                <span>
                  <span className="px">{s.name}</span>
                  <span className="block text-sm text-ink-3">{s.what}</span>
                </span>
                <span className="px shrink-0 text-ink-2">{levels(s.levels)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-ink-3">
            Each skill is taught to one character only. The levels must all be gained by that character, without changing master.
          </p>
        </Win>
      ))}
    </div>
  );
}

function StayingLow() {
  return (
    <Win title="Staying low level">
      <p>
        A master only changes the levels you gain while training with them. Every level you gain before that is one they can't
        improve, so some builds hold back and wait.
      </p>
      <ul className="tags grid-cols-1! gap-2!">
        {[
          'Run from ordinary fights. Your Defense drops for that round, so heal first.',
          'Experience is shared between whoever is standing at the end. Anyone knocked out gets none.',
          'Each knockout takes about 10% off maximum HP. Camping does not fix it, but sleeping in a bed does.',
          'Carry extra Healing Herbs and Antidotes. Low levels mean low HP and fewer spells.',
        ].map((t) => (
          <li key={t} className="flex items-baseline">
            <span>{t}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-ink-2">
        This is optional and makes boss fights harder. If you get stuck, gain a few levels: you lose a small bonus, not the build.
      </p>
    </Win>
  );
}

/** Tells apart steps that start at a place you have been before. */
const STEP_NOTE: Record<string, string> = { 'yraall-spring': ', spring', 'bunyans-house': ', alone' };

function Mods({ m }: { m: Master }) {
  return (
    <div className="mods mt-2">
      {Object.entries(m.mods).map(([stat, n]) => (
        <span key={stat}>
          <Lab>{stat}</Lab>
          <span className={n > 0 ? 'up' : 'down'}>{n > 0 ? `+${n}` : n}</span>
        </span>
      ))}
      <p className="col-span-3 text-sm text-ink-3">{Object.keys(m.mods).length ? 'Added to every level-up' : 'No change to your level-ups'}</p>
    </div>
  );
}

function CharacterCard({ c, number, masters, state }: { c: Character; number: number; masters: Master[]; state: ProgressState }) {
  const t = state.party[c.id];
  const { learned } = state;
  const [want, setWant] = useState<MasterId | null | undefined>();
  const [showLater, setShowLater] = useState(false);

  const master = masterOf(t);
  const trained = levelsTrained(t);
  const ready = readySkills(t, learned);
  const next = nextSkill(t, learned);
  const build = c.builds[t.build];
  const best = recommendedMaster(build, state.lastAreaId);
  const pick = best && MASTER_BY_ID.get(best);
  const now = currentStep(build, state.lastAreaId);
  // From the current step on. Later ones stay out of sight until their area is revealed.
  const steps = build.steps.slice(build.steps.indexOf(now)).filter((s) => s === now || isAreaRevealed(AREA_INDEX.get(s.from)!, state));
  const spoilersAllowed = state.settings.spoilers === 'all';

  const choose = (id: MasterId | null) => {
    if (id !== t.master && trained > 0) setWant(id);
    else {
      progressStore.setMaster(c.id, id);
      setWant(undefined);
    }
  };

  return (
    <article id={`c-${c.id}`} className="win grid gap-3">
      <div className="status">
        <div>
          <div className="name">
            <i aria-hidden="true">{number}</i>
            <h2 className="slot flex-1 px-2">{c.name}</h2>
          </div>
          <div className="lv">
            <Lab>LV</Lab>
            <output aria-label={`${c.name} level`}>{t.level}</output>
            <button
              type="button"
              className="btn"
              aria-label={`${c.name} level down`}
              disabled={t.level <= (t.master ? t.since : 1)}
              onClick={() => progressStore.setLevel(c.id, t.level - 1)}
            >
              -
            </button>
            <button
              type="button"
              className="btn"
              aria-label={`${c.name} level up`}
              disabled={t.level >= MAX_LEVEL}
              onClick={() => progressStore.setLevel(c.id, t.level + 1)}
            >
              +
            </button>
          </div>
          <p className="mt-1 text-sm text-ink-3">{master ? `${levels(trained)} trained with ${master.name}` : c.role}</p>
        </div>
        <Picture id={c.imageId} className="pf face h-[144px] w-[114px]" />
      </div>

      {masters.length > 0 && (
        <label className="flex items-center gap-3">
          <span className="px">Master</span>
          <select
            className="inp"
            aria-label={`${c.name}'s master`}
            value={(want === undefined ? t.master : want) ?? ''}
            onChange={(e) => choose((e.target.value || null) as MasterId | null)}
          >
            <option value="">None</option>
            {masters.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
      )}

      {want !== undefined && master && (
        <div className="say" role="alert">
          <p>
            <span className="text-warn">Leave {master.name}?</span> {c.name} loses {levels(trained)} of training.
            {ready.length > 0
              ? ` Collect ${ready.map((s) => s.name).join(' and ')} first.`
              : next
                ? ` ${next.name} is only ${levels(next.levels - trained)} away.`
                : ''}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn main" onClick={() => setWant(undefined)}>
              Stay
            </button>
            <button
              type="button"
              className="btn risk"
              onClick={() => {
                progressStore.setMaster(c.id, want);
                setWant(undefined);
              }}
            >
              Leave anyway
            </button>
          </div>
        </div>
      )}

      {master && (
        <>
          <Mods m={master} />
          <ul className="steps">
            {master.skills.map((s) => {
              const st = skillState(t, s, learned);
              const by = learned[s.id];
              return (
                <li key={s.id} className={st === 'learned' ? 'known' : st === 'ready' ? 'ready' : ''}>
                  <span>{s.name}</span>
                  <Bar pct={st === 'learned' ? 100 : Math.min(100, (trained / s.levels) * 100)} />
                  <em>
                    {st === 'learned' ? (
                      <button
                        type="button"
                        className="underline"
                        aria-label={`${s.name} learned${by === c.id ? '' : ' by someone else'}. Undo`}
                        onClick={() => progressStore.setLearned([s.id], null)}
                      >
                        {by === c.id ? 'Learned' : 'Taken'}
                      </button>
                    ) : st === 'ready' ? (
                      'Ready!'
                    ) : (
                      `in ${s.levels - trained} LV`
                    )}
                  </em>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {master && ready.length > 0 && (
        <div className="say flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 flex-1 basis-48">
            <span className="text-gold">Go back to {master.name}!</span> {ready.map((s) => s.name).join(' and ')}{' '}
            {ready.length > 1 ? 'are' : 'is'} ready.
            <span className="block text-sm text-ink-3">Make sure {c.name} has room in the skill notes first.</span>
          </p>
          <button
            type="button"
            className="btn main"
            onClick={() =>
              progressStore.setLearned(
                ready.map((s) => s.id),
                c.id,
              )
            }
          >
            Learned
          </button>
        </div>
      )}

      <section className="recline grid gap-3" aria-label={`${c.name}'s build`}>
        {c.builds.length > 1 && (
          <div role="group" aria-label="Choose a build" className="flex flex-wrap gap-2">
            {c.builds.map((b, i) => (
              <button
                key={b.name}
                type="button"
                className="tab"
                aria-pressed={i === t.build}
                onClick={() => {
                  progressStore.setBuild(c.id, i);
                  setShowLater(false);
                }}
              >
                {b.name}
              </button>
            ))}
          </div>
        )}
        <div>
          <h3 className="flex items-center justify-between gap-3">
            {build.name} build
            <span className={`chip shrink-0 ${now.levels === 'low' ? 'text-warn' : 'text-good'}`}>
              {now.levels === 'low' ? 'Stay low level' : 'Level up'}
            </span>
          </h3>
          <p className="mt-1 text-ink-2">{build.goal}</p>
        </div>
        <ol className="grid gap-2">
          {steps.map((s) => {
            const area = AREA_BY_ID.get(s.from)!;
            return (
              <li key={s.from} aria-current={s === now ? 'step' : undefined} className={s === now ? '' : 'text-ink-3'}>
                <span className={`px block ${s === now ? 'text-gold' : ''}`}>
                  {s === now ? 'Now' : 'From'}: {area.location}
                  {STEP_NOTE[area.id]}
                </span>
                {s.text}
              </li>
            );
          })}
        </ol>
        {best !== undefined && (
          <p className={best === t.master ? 'text-good' : 'text-gold'}>
            {best === t.master
              ? `${pick ? pick.name : 'No master'} is the right choice for now.`
              : `Recommended for now: ${pick ? pick.name : 'no master'}.`}
          </p>
        )}
        {spoilersAllowed || showLater ? (
          <p className="text-ink-2">
            <Lab>Later</Lab> {build.later}
          </p>
        ) : (
          <button type="button" className="min-h-11 text-left text-ink-2 underline" onClick={() => setShowLater(true)}>
            Plan ahead (spoilers)
          </button>
        )}
      </section>
    </article>
  );
}
