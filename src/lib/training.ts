import { MASTER_BY_ID, type Master, type MasterSkill } from '../data/party';
import type { CharacterId, MasterId } from '../types/game';

export const MAX_LEVEL = 99;

export interface Trainee {
  level: number;
  master: MasterId | null;
  /** Level at which training with the current master began. */
  since: number;
  /** Index into the character's builds. */
  build: number;
}

export const newTrainee = (level = 1): Trainee => ({ level, master: null, since: level, build: 0 });

/** Skill id -> who learned it. A master teaches each skill once, to the whole party. */
export type Learned = Record<string, CharacterId>;

export type SkillState = 'learned' | 'ready' | 'training';

export const levelsTrained = (t: Trainee) => (t.master ? t.level - t.since : 0);

export const masterOf = (t: Trainee): Master | undefined => (t.master ? MASTER_BY_ID.get(t.master) : undefined);

export function skillState(t: Trainee, s: MasterSkill, learned: Learned): SkillState {
  if (s.id in learned) return 'learned';
  return levelsTrained(t) >= s.levels ? 'ready' : 'training';
}

export const readySkills = (t: Trainee, learned: Learned) =>
  masterOf(t)?.skills.filter((s) => skillState(t, s, learned) === 'ready') ?? [];

export const nextSkill = (t: Trainee, learned: Learned) =>
  masterOf(t)?.skills.find((s) => skillState(t, s, learned) === 'training');

/** Changing level never drops below where training began, and stays within 1 to 99. */
export function withLevel(t: Trainee, level: number): Trainee {
  const floor = t.master ? t.since : 1;
  return { ...t, level: Math.min(MAX_LEVEL, Math.max(floor, Math.round(level))) };
}

/** Changing master starts the count again from the current level. */
export function withMaster(t: Trainee, master: MasterId | null): Trainee {
  return master === t.master ? t : { ...t, master, since: t.level };
}

export const levels = (n: number) => `${n} level${n === 1 ? '' : 's'}`;
