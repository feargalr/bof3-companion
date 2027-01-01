import { beforeEach, describe, expect, it } from 'vitest';
import { ALL_ENTRIES, getArea } from '../data';
import { buildExport, parseImport } from '../lib/importExport';
import { beforeYouLeave } from '../lib/missables';
import { createProgressStore, emptyState, normaliseState, STORAGE_KEY } from '../lib/progress';
import { href, parseHash, type Route } from '../lib/router';
import { buildIndex, search } from '../lib/search';
import { genesUnlocked, isAreaRevealed } from '../lib/spoilers';
import { ALL_AREAS } from '../data';

beforeEach(() => localStorage.clear());

describe('saved progress', () => {
  it('survives a reload', () => {
    const a = createProgressStore(localStorage);
    a.toggle('p1.mcneil.burn');
    a.setGene('flame', true);
    a.setLevel('ryu', 8);
    a.setMaster('ryu', 'mygas');
    a.setLevel('ryu', 9);
    a.setLearned(['mygas.frost'], 'ryu');
    expect(createProgressStore(localStorage).getState()).toEqual(a.getState());
    expect(a.getState().party.ryu).toMatchObject({ level: 9, since: 8, master: 'mygas' });
  });

  it('has its own storage key, separate from the FF9 companion', () => {
    expect(STORAGE_KEY).toMatch(/^bof3-companion\//);
  });

  it('drops junk instead of crashing', () => {
    const s = normaliseState({
      completed: { ok: 1, bad: 'x' },
      genes: { flame: 1, nonsense: 2 },
      splice: ['flame', 'flame', 'zzz'],
      party: { ryu: { level: 500, master: 'nobody', since: 40, build: 9 } },
      learned: { 'mygas.frost': 'ryu', 'mygas.typhoon': 'nobody' },
    });
    // Flame also ticks its entry in the area that holds it.
    expect(s.completed).toEqual({ ok: 1, 'p1.wyndia-dungeon.flame-gene': 1 });
    expect(s.genes).toEqual({ flame: 1 });
    expect(s.splice).toEqual(['flame']);
    expect(s.party.ryu).toEqual({ level: 1, master: null, since: 1, build: 0 });
    expect(s.learned).toEqual({ 'mygas.frost': 'ryu' });
    expect(normaliseState(null)).toEqual(emptyState());
  });

  it('round-trips a backup and refuses one from the FF9 companion', () => {
    const file = buildExport(emptyState());
    expect(parseImport(JSON.stringify(file), new Set()).ok).toBe(true);
    expect(parseImport(JSON.stringify({ ...file, app: 'ffix-companion' }), new Set()).ok).toBe(false);
    expect(parseImport('not json', new Set()).ok).toBe(false);
  });
});

describe('before you leave', () => {
  const glaus = getArea('mt-glaus')!;
  const steal = 'p1.mt-glaus.nue-power-food-1';

  it('warns about a boss steal until it is ticked', () => {
    expect(beforeYouLeave(glaus, ALL_ENTRIES, {}).important.map((e) => e.id)).toContain(steal);
    expect(beforeYouLeave(glaus, ALL_ENTRIES, { [steal]: 1 }).count).toBe(0);
  });

  it('lists the tree house items on the manor roof, not in the woods', () => {
    const ids = (area: string) => {
      const w = beforeYouLeave(getArea(area)!, ALL_ENTRIES, {});
      return [...w.critical, ...w.important, ...w.lower].map((e) => e.id);
    };
    expect(ids('manor-roof')).toContain('p1.cedar-woods.house-worm');
    expect(ids('cedar-woods')).not.toContain('p1.cedar-woods.house-worm');
  });
});

describe('finding things', () => {
  it('searches names and notes', () => {
    const hits = search(buildIndex(ALL_AREAS), 'silver knife', {}, {});
    expect(hits[0].entry.id).toBe('p1.yraall-spring.silver-knife');
  });

  it('hides areas more than one step ahead', () => {
    const s = emptyState();
    expect(isAreaRevealed(1, s)).toBe(true);
    expect(isAreaRevealed(2, s)).toBe(false);
  });

  it('opens the genes on reaching the first area that holds one', () => {
    expect(genesUnlocked({ furthestAreaIndex: 11 }, 12)).toBe(false);
    expect(genesUnlocked({ furthestAreaIndex: 12 }, 12)).toBe(true);
    expect(genesUnlocked({ furthestAreaIndex: 99 }, -1)).toBe(false);
  });

  it('round-trips every route', () => {
    const routes: Route[] = [
      { name: 'journey' },
      { name: 'area', areaId: 'mcneil', entryId: 'p1.mcneil.burn' },
      { name: 'genes' },
      { name: 'skills' },
      { name: 'skills', entryId: 'p1.mcneil.burn' },
      { name: 'party' },
      { name: 'search', q: 'skill ink' },
      { name: 'progress' },
      { name: 'about' },
    ];
    for (const r of routes) expect(parseHash(href(r))).toEqual(r);
  });
});
