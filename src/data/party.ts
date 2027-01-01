import type { CharacterId, MasterId } from '../types/game';

export type Stat = 'HP' | 'AP' | 'Pwr' | 'Def' | 'Agl' | 'Int';

export interface MasterSkill {
  /** Persisted: never change. */
  id: string;
  name: string;
  /** Levels that one character must gain under the master. */
  levels: number;
  what: string;
}

export interface Master {
  id: MasterId;
  name: string;
  where: string;
  price: string;
  /** Area where the master first becomes available. */
  fromArea: string;
  /** Change to each level-up while apprenticed. */
  mods: Partial<Record<Stat, number>>;
  skills: MasterSkill[];
}

/** Only masters you can reach in the areas the app covers. More come with their areas. */
export const MASTERS: Master[] = [
  {
    id: 'mygas',
    name: 'Mygas',
    where: 'The [?] clearing north-west of McNeil, by the big tree stump.',
    price: "All your zenny. Spend it first; he'll take you on even with an empty purse.",
    fromArea: 'yraall-spring',
    mods: { AP: 1, Int: 2, Pwr: -1, Def: -1 },
    skills: [
      { id: 'mygas.frost', name: 'Frost', levels: 1, what: 'Ice attack on one enemy' },
      { id: 'mygas.meditation', name: 'Meditation', levels: 4, what: 'Raises Int for the battle' },
      { id: 'mygas.magic-ball', name: 'Magic Ball', levels: 6, what: 'Magic attack on one enemy' },
      { id: 'mygas.typhoon', name: 'Typhoon', levels: 8, what: 'Wind attack on every enemy' },
    ],
  },
];

export const MASTER_BY_ID = new Map(MASTERS.map((m) => [m.id, m]));
export const ALL_SKILLS = MASTERS.flatMap((m) => m.skills);

export interface Build {
  name: string;
  /** Best choice among the masters reachable so far; null = stay independent. */
  master: MasterId | null;
  why: string;
  /** Extra reasoning that gives away the story. */
  spoiler?: string;
}

export interface Character {
  id: CharacterId;
  name: string;
  role: string;
  /** Area where they join. */
  joins: string;
  /** Portrait key in images.ts. Only set where we have confirmed art for this point in the story. */
  imageId?: string;
  builds: Build[];
}

export const CHARACTERS: Character[] = [
  {
    id: 'ryu',
    name: 'Ryu',
    role: 'Sword and healing',
    joins: 'cedar-woods',
    imageId: 'ryu',
    builds: [
      {
        name: 'Dragon',
        master: 'mygas',
        why: 'Transforming runs on AP, and Mygas adds AP every level. Stay at least until Frost, which takes a single level.',
      },
      {
        name: 'Fighter',
        master: 'mygas',
        why: 'Learn Frost, then stop training. Mygas costs Power and Defense on every level after that.',
        spoiler: 'Bunyan starts taking apprentices soon after the manor. He adds HP, Power and Defense, so he is the one to wait for.',
      },
    ],
  },
  {
    id: 'rei',
    name: 'Rei',
    role: 'Speed and stealing',
    joins: 'mcneil',
    imageId: 'rei',
    builds: [
      {
        name: 'Thief',
        master: null,
        why: 'Mygas lowers Power and Defense, and Rei uses little magic yet. Leave him free.',
        spoiler: 'Rei leaves the party after the manor and is gone for a long time. Give the training to Ryu.',
      },
    ],
  },
  {
    id: 'teepo',
    name: 'Teepo',
    role: 'Attack magic',
    joins: 'mcneil',
    imageId: 'teepo',
    builds: [
      {
        name: 'Mage',
        master: 'mygas',
        why: 'His magic gains from the extra Int and AP. Each skill is taught only once, though, so let Ryu reach Frost first.',
        spoiler: 'Teepo leaves for good after the manor. His skills go to your skill notes, and moving them to Ryu costs a Skill Ink.',
      },
    ],
  },
];

export const CHARACTER_BY_ID = new Map(CHARACTERS.map((c) => [c.id, c]));
