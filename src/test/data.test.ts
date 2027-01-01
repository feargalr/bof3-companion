import { describe, expect, it } from 'vitest';
import { ALL_AREAS, ALL_ENTRIES } from '../data';
import { validateData } from '../lib/validate';

describe('game data', () => {
  it('passes every integrity check', () => {
    expect(validateData(ALL_AREAS)).toEqual([]);
  });

  it('catches broken references and duplicate ids', () => {
    const [mine, woods] = ALL_AREAS;
    const bad = { ...woods, entries: [woods.entries[0], { ...woods.entries[0], requires: ['p1.nowhere.nothing'] }] };
    const issues = validateData([mine, bad]).join('\n');
    expect(issues).toContain('requires unknown entry');
    expect(issues).toContain('duplicate entry id');
  });

  it('runs from the opening to the foot of Mt. Boumore', () => {
    expect(ALL_AREAS[0].id).toBe('dauna-mine');
    expect(ALL_AREAS.at(-1)?.id).toBe('foot-of-boumore');
  });

  it('never rests an entry on QuMarsh alone', () => {
    const alone = ALL_ENTRIES.filter((e) => e.sources.length === 1 && e.sources[0] === 'qumarsh');
    expect(alone).toEqual([]);
  });
});
