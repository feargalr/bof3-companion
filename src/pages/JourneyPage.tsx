import { GeneStrip } from '../components/GeneStrip';
import { Bar, Picture, Win } from '../components/ui';
import { ALL_AREAS, ALL_ENTRIES, AREA_INDEX, COVERAGE, getArea } from '../data';
import { REGION_NAME, type RegionId } from '../data/regions';
import { beforeYouLeave } from '../lib/missables';
import { useProgress } from '../lib/progress';
import { href } from '../lib/router';
import { genesUnlocked, isAreaRevealed, shownLocation } from '../lib/spoilers';
import { areaProgress, outstandingWarnings, progressOf } from '../lib/stats';
import type { Area } from '../types/game';

export function JourneyPage() {
  const state = useProgress();
  const { completed } = state;
  const overall = progressOf(ALL_ENTRIES, completed);
  const current = getArea(state.lastAreaId);
  // Only what you've reached counts as outstanding.
  const reached = current ? AREA_INDEX.get(current.id)! : -1;
  const outstanding = outstandingWarnings(
    ALL_ENTRIES.filter((e) => AREA_INDEX.get(e.areaId)! <= reached),
    completed,
  ).length;

  // In story order, so a region you come back to later gets a second window.
  const visits: { region: RegionId; chapters: { title: string; areas: Area[] }[] }[] = [];
  for (const a of ALL_AREAS) {
    if (visits.at(-1)?.region !== a.region) visits.push({ region: a.region, chapters: [] });
    const { chapters } = visits.at(-1)!;
    if (chapters.at(-1)?.title !== a.chapter) chapters.push({ title: a.chapter, areas: [] });
    chapters.at(-1)!.areas.push(a);
  }

  return (
    <>
      <header className="hero">
        <Picture id="world" />
        <div>
          <div className="mx-auto flex max-w-xl items-end justify-between gap-3">
            <div>
              <h1>Breath of Fire III Companion</h1>
              <p className="on-art">Masters, treasure and everything worth finding</p>
            </div>
            <a href={href({ name: 'search' })} className="btn">
              Search
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto mt-4 grid max-w-xl gap-4 px-3">
        <Win>
          <p className="text-ink-3">{current ? current.chapter : 'Not started'}</p>
          <h2 className="big">{current ? current.location : 'Begin at the Dauna Mine'}</h2>
          {current && <p className="text-ink-2">{current.visit}</p>}
          <p className="mt-2 flex items-center gap-3">
            <Bar pct={overall.pct} label="Guide completion" />
            <span className="px text-gold">
              {overall.done}/{overall.total}
            </span>
          </p>
          {outstanding > 0 && (
            <p className="mt-2 text-warn">
              {outstanding} worthwhile {outstanding === 1 ? 'thing is' : 'things are'} still open up to here.
            </p>
          )}
          <a href={href({ name: 'area', areaId: (current ?? ALL_AREAS[0]).id })} className="btn main full mt-3">
            {current ? 'Continue' : 'Start the journey'}
          </a>
        </Win>

        {genesUnlocked(state) && <GeneStrip state={state} />}

        {visits.map((v) => (
          <Win key={v.chapters[0].areas[0].id} title={REGION_NAME[v.region]} className="pb-1">
            <div className="grid gap-4">
              {v.chapters.map((ch) => (
                <div key={ch.title}>
                  <h3 className="lab">{ch.title}</h3>
                  <ol className="rows">
                    {ch.areas.map((a) => {
                      const idx = AREA_INDEX.get(a.id)!;
                      const revealed = isAreaRevealed(idx, state);
                      const p = areaProgress(a, completed);
                      const left = idx <= reached ? beforeYouLeave(a, ALL_ENTRIES, completed).count : 0;
                      const here = a.id === current?.id;
                      return (
                        <li key={a.id}>
                          <a
                            href={href({ name: 'area', areaId: a.id })}
                            aria-current={here ? 'location' : undefined}
                            className={`flex min-h-14 items-center gap-2 py-2 ${here ? 'here' : ''}`}
                          >
                            <span className="min-w-0 flex-1">
                              <span className={`px block ${here ? 'text-gold' : 'text-white'}`}>{shownLocation(a, idx, state)}</span>
                              <span className="block text-sm text-ink-3">
                                {revealed ? a.visit : 'Hidden until you get closer'}
                                {left > 0 && <span className="text-warn">, {left} to get first</span>}
                              </span>
                            </span>
                            <span className={`px ${p.done === p.total ? 'text-good' : 'text-ink-2'}`}>
                              {p.done}/{p.total}
                            </span>
                          </a>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ))}
            </div>
          </Win>
        ))}
        <p className="say">
          The guide covers {COVERAGE} so far. More is on the way, and your progress on this device carries over.
        </p>
      </div>
    </>
  );
}
