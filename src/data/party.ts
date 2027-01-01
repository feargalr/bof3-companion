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

/** What to do with a build from one point in the story until the next step. */
export interface BuildStep {
  /** Area where this advice starts. */
  from: string;
  /** Whether to hold levels back for a better master, or gain them now. */
  levels: 'low' | 'up';
  text: string;
}

/** Saved by position, so add new builds to the end of a character's list. */
export interface Build {
  name: string;
  goal: string;
  /** Best choice among the masters reachable so far; null = stay independent. */
  master: MasterId | null;
  /** In story order, starting where the character joins. */
  steps: BuildStep[];
  /** Where the build goes next. Gives away the story. */
  later: string;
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
        goal: 'Plenty of AP, because transforming costs AP every turn.',
        master: 'mygas',
        steps: [
          { from: 'cedar-woods', levels: 'low', text: 'Stay as close to level 1 as you can. Levels gained before you have a master add no extra AP, and you never get them back.' },
          { from: 'mt-glaus', levels: 'low', text: "Let Rei carry the fights. Ryu can't cure poison until level 4, so pack Antidotes." },
          { from: 'yraall-spring', levels: 'up', text: 'Train with Mygas before you fight anything, then start leveling. Each level adds 1 extra AP and 2 Int, for 1 less Power and Defense. Collect what he owes you before you take the job.' },
          { from: 'manor-grounds', levels: 'up', text: "Keep leveling. You can't leave until the job is done, so see Mygas again afterwards." },
        ],
        later: "Giotto, near Rhapala, suits this build best: 4 HP and 3 AP extra on every level. He asks for 2000 fishing points. Once you have Mygas's skills, slow down again and save levels for him. Meryleep is next, for Agility: a fast enough Ryu gets extra turns, and those cost no AP as a dragon. Skip Bunyan, who takes 2 AP from each level.",
      },
      {
        name: 'Fighter',
        goal: 'High Power, HP and Defense for sword attacks.',
        master: null,
        steps: [
          { from: 'cedar-woods', levels: 'low', text: 'Stay as close to level 1 as you can, and save those levels for a master who adds Power.' },
          { from: 'mt-glaus', levels: 'low', text: "Let Rei carry the fights. Ryu can't cure poison until level 4, so pack Antidotes." },
          { from: 'yraall-spring', levels: 'low', text: 'Skip Mygas, who takes 1 Power and 1 Defense from each level. Let Teepo train with him instead.' },
          { from: 'manor-grounds', levels: 'low', text: 'Let the others take the experience where you can. Silver Knives do most of the work on the ghosts. Ryu will gain a few levels anyway, and that is fine.' },
        ],
        later: 'Bunyan starts taking apprentices soon after the manor, and this is who you were waiting for: 2 HP, 2 Power and 1 Defense extra on every level, for less AP and Int. Level freely with him, for at least the 5 levels that teach Focus. Much later, Ladon adds even more Power and Defense, but HP and AP almost stop growing.',
      },
      {
        name: 'Relaxed',
        goal: 'No planning. Best for a first playthrough.',
        master: 'mygas',
        steps: [
          { from: 'cedar-woods', levels: 'up', text: 'Level as you play. Reach level 4 before Mt. Glaus, so Ryu can cure poison.' },
          { from: 'yraall-spring', levels: 'up', text: 'Train with Mygas for at least one level to learn Frost. Aim for level 8 or 9 before you take the job.' },
        ],
        later: 'Switch to Bunyan soon after the manor if you want a tougher Ryu, or stay with Mygas if you would rather have AP.',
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
        goal: 'Fast, steals from bosses, and wins the fights while the others stay low.',
        master: null,
        steps: [
          { from: 'mcneil', levels: 'up', text: 'Let him do the fighting. Any win where only Rei is left standing gives him all the experience.' },
          { from: 'yraall-spring', levels: 'up', text: 'Leave him without a master. Mygas lowers Power and Defense, and Rei uses little magic.' },
        ],
        later: "Rei leaves after the manor and is gone for a long time, so don't spend training on him now. When he is back, D'lonzo adds Power and Agility, and Meryleep adds even more Agility.",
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
        goal: "Learn all four of Mygas's skills for the party.",
        master: 'mygas',
        steps: [
          { from: 'mcneil', levels: 'low', text: 'Keep him at level 1 if you can. The first few levels are the quickest to gain, so save them for a master.' },
          { from: 'yraall-spring', levels: 'up', text: "Train with Mygas, then let Teepo win fights. Eight levels earn all four skills. Each is taught only once, so if Ryu trains here too, decide who collects what." },
          { from: 'manor-grounds', levels: 'up', text: 'Finish his eight levels here. When the job is done, visit Mygas before you go home.' },
        ],
        later: 'Teepo leaves for good after the manor. His skills go to your skill notes, and giving them to someone else costs a Skill Ink. Nina joins soon and makes good use of Magic Ball and Typhoon.',
      },
    ],
  },
];

export const CHARACTER_BY_ID = new Map(CHARACTERS.map((c) => [c.id, c]));
