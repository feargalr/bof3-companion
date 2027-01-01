import { describe, expect, it } from 'vitest';
import { FORMS } from '../data/genes';
import { CHARACTER_BY_ID } from '../data/party';
import { currentStep } from '../lib/builds';
import { resolveSplice, toggleInSplice } from '../lib/splice';
import { levelsTrained, nextSkill, readySkills, withLevel, withMaster, type Trainee } from '../lib/training';

describe('splicing', () => {
  it('returns nothing for an empty mix', () => expect(resolveSplice([])).toBeNull());

  it.each(FORMS)('makes $form from its recipe', ({ form, genes }) => {
    expect(resolveSplice(genes)?.form).toBe(form);
  });

  it('adds up AP and rounds the per-turn drain up', () => {
    expect(resolveSplice(['flame', 'frost', 'thunder'])).toMatchObject({ cost: 15, perTurn: 8, hp: 220 });
  });

  it('turns fire to ice with Reverse', () => {
    const moves = resolveSplice(['flame', 'reverse'])!.geneMoves;
    expect(moves).toContain('Frost Breath');
    expect(moves).not.toContain('Flame Breath');
  });

  it('holds three genes, dropping the oldest', () => {
    expect(toggleInSplice(['flame', 'frost', 'thunder'], 'thorn')).toEqual(['frost', 'thunder', 'thorn']);
    expect(toggleInSplice(['flame', 'frost'], 'flame')).toEqual(['frost']);
  });
});

describe('training', () => {
  const fresh: Trainee = { level: 8, master: null, since: 1, build: 0 };

  it('counts only levels gained under the master', () => {
    const t = withMaster(fresh, 'mygas');
    expect(levelsTrained(t)).toBe(0);
    expect(readySkills(withLevel(t, 9), {}).map((s) => s.name)).toEqual(['Frost']);
    expect(nextSkill(withLevel(t, 9), {})?.name).toBe('Meditation');
  });

  it('starts over after leaving', () => {
    const left = withMaster(withLevel(withMaster(fresh, 'mygas'), 11), null);
    expect(levelsTrained(withMaster(left, 'mygas'))).toBe(0);
  });

  it('teaches each skill once to the whole party', () => {
    const t = withLevel(withMaster(fresh, 'mygas'), 9);
    expect(readySkills(t, { 'mygas.frost': 'teepo' })).toEqual([]);
  });

  it('keeps levels between where training began and 99', () => {
    expect(withLevel(withMaster(fresh, 'mygas'), 2).level).toBe(8);
    expect(withLevel(fresh, 200).level).toBe(99);
  });
});

describe('build plans', () => {
  const [dragon, fighter] = CHARACTER_BY_ID.get('ryu')!.builds;

  it('follows the story', () => {
    expect(currentStep(dragon, undefined).from).toBe('cedar-woods');
    expect(currentStep(dragon, 'mcneil').from).toBe('cedar-woods');
    expect(currentStep(dragon, 'glaus-caverns').from).toBe('mt-glaus');
    expect(currentStep(dragon, 'manor-roof').from).toBe('manor-grounds');
  });

  it('holds a fighter back where a dragon starts leveling', () => {
    expect(currentStep(dragon, 'yraall-spring').levels).toBe('up');
    expect(currentStep(fighter, 'yraall-spring').levels).toBe('low');
  });
});
