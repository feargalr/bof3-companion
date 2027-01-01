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
  {
    id: 'bunyan',
    name: 'Bunyan',
    where: 'His house in Cedar Woods. Leave the woods and come back after he rescues you.',
    price: 'Nothing. Just talk to him.',
    fromArea: 'bunyans-house',
    mods: { HP: 2, Pwr: 2, Def: 1, AP: -2, Int: -3 },
    skills: [
      { id: 'bunyan.risky-blow', name: 'Risky Blow', levels: 2, what: 'A critical hit, if it lands' },
      { id: 'bunyan.focus', name: 'Focus', levels: 5, what: 'Raises Power for the battle, twice at most' },
      { id: 'bunyan.super-combo', name: 'Super Combo', levels: 8, what: 'Button-press combo on one enemy, 12 AP' },
      { id: 'bunyan.disembowel', name: 'Disembowel', levels: 10, what: 'A fatal blow that lowers maximum HP' },
    ],
  },
  {
    id: 'durandal',
    name: 'Durandal',
    where: 'The [?] hut between the walls, on the east side of Wyndia.',
    price: 'Nothing. He changes no stats either.',
    fromArea: 'wyndia',
    mods: {},
    skills: [
      { id: 'durandal.unmotivate', name: 'Unmotivate', levels: 1, what: 'The target loses the will to fight' },
      { id: 'durandal.feign-swing', name: 'Feign Swing', levels: 2, what: 'A swing that only pretends to hit' },
      { id: 'durandal.backhand', name: 'Backhand', levels: 3, what: 'A hit that never kills. Wakes sleeping friends' },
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
  /** Best master from here on; null = none. Left out, the previous step's choice stands. */
  master?: MasterId | null;
  text: string;
}

/** Saved by position, so add new builds to the end of a character's list. */
export interface Build {
  name: string;
  goal: string;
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
  /** Level they join at, if not 1. */
  joinLevel?: number;
  /** Last area before they leave the party. */
  leavesAfter?: string;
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
        steps: [
          { from: 'cedar-woods', levels: 'low', text: 'Stay as close to level 1 as you can. Levels gained before you have a master add no extra AP, and you never get them back.' },
          { from: 'mt-glaus', levels: 'low', text: "Let Rei carry the fights. Ryu can't cure poison until level 4, so pack Antidotes." },
          { from: 'yraall-spring', levels: 'up', master: 'mygas', text: 'Train with Mygas before you fight anything, then start leveling. Each level adds 1 extra AP and 2 Int, for 1 less Power and Defense. Collect what he owes you before you take the job.' },
          { from: 'manor-grounds', levels: 'up', text: "Keep leveling. You can't leave until the job is done, so see Mygas again afterwards." },
          { from: 'bunyans-house', levels: 'up', text: "Collect everything Mygas still owes you before you cross the mountain, because you can't visit him again for a long time. Skip Bunyan, who takes 2 AP and 3 Int from each level." },
          { from: 'wyndia-dungeon', levels: 'up', text: 'This is what the AP was for. The Flame form costs 5 AP, then 3 a turn. Save it for bosses and let your sword handle the rest.' },
          { from: 'wyndia', levels: 'low', text: "If you already have all of Mygas's skills, slow down and save levels for a master with even more AP. If not, keep training. The levels still count while you are far away from him." },
        ],
        later: "Giotto, near Rhapala, suits this build best: 4 HP and 3 AP extra on every level. He asks for 2000 fishing points. Once you have Mygas's skills, slow down again and save levels for him. Meryleep is next, for Agility: a fast enough Ryu gets extra turns, and those cost no AP as a dragon.",
      },
      {
        name: 'Fighter',
        goal: 'High Power, HP and Defense for sword attacks.',
        steps: [
          { from: 'cedar-woods', levels: 'low', master: null, text: 'Stay as close to level 1 as you can, and save those levels for a master who adds Power.' },
          { from: 'mt-glaus', levels: 'low', text: "Let Rei carry the fights. Ryu can't cure poison until level 4, so pack Antidotes." },
          { from: 'yraall-spring', levels: 'low', text: 'Skip Mygas, who takes 1 Power and 1 Defense from each level. Let Teepo train with him instead.' },
          { from: 'manor-grounds', levels: 'low', text: 'Let the others take the experience where you can. Silver Knives do most of the work on the ghosts. Ryu will gain a few levels anyway, and that is fine.' },
          { from: 'bunyans-house', levels: 'up', master: 'bunyan', text: 'Start with Bunyan before you fight anything: 2 HP, 2 Power and 1 Defense extra on every level. Gain five levels near the woods and collect Focus now, because you will not be back for a long time.' },
          { from: 'wyndia', levels: 'up', text: 'Stay with Bunyan. Eight levels earn Super Combo and ten earn Disembowel, ready for whenever you see him again. Put your money into swords: the Claymore here is the strongest for a long while.' },
        ],
        later: 'Bunyan, soon after the manor, is the master you are saving levels for. He suits this build for the rest of childhood. Much later, Ladon adds even more Power and Defense, but HP and AP almost stop growing.',
      },
      {
        name: 'Relaxed',
        goal: 'No planning. Best for a first playthrough.',
        steps: [
          { from: 'cedar-woods', levels: 'up', text: 'Level as you play. Reach level 4 before Mt. Glaus, so Ryu can cure poison.' },
          { from: 'yraall-spring', levels: 'up', master: 'mygas', text: 'Train with Mygas for at least one level to learn Frost. Aim for level 8 or 9 before you take the job.' },
          { from: 'bunyans-house', levels: 'up', master: 'bunyan', text: 'Make sure Ryu has Frost from Mygas, then switch to Bunyan for a tougher Ryu. Stay with Mygas instead if you like using dragon forms. Aim for level 12 or more before the mountain.' },
          { from: 'wyndia', levels: 'up', text: 'Keep going as you are. A new sword from the shop helps more than anything else here.' },
        ],
        later: 'Either master will carry you to the end of childhood. Change only when somebody offers a skill you want.',
      },
    ],
  },
  {
    id: 'rei',
    name: 'Rei',
    role: 'Speed and stealing',
    joins: 'mcneil',
    leavesAfter: 'homecoming',
    imageId: 'rei',
    builds: [
      {
        name: 'Thief',
        goal: 'Fast, steals from bosses, and wins the fights while the others stay low.',
        steps: [
          { from: 'mcneil', levels: 'up', master: null, text: 'Let him do the fighting. Any win where only Rei is left standing gives him all the experience.' },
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
    leavesAfter: 'homecoming',
    imageId: 'teepo',
    builds: [
      {
        name: 'Mage',
        goal: "Learn all four of Mygas's skills for the party.",
        steps: [
          { from: 'mcneil', levels: 'low', text: 'Keep him at level 1 if you can. The first few levels are the quickest to gain, so save them for a master.' },
          { from: 'yraall-spring', levels: 'up', master: 'mygas', text: "Train with Mygas, then let Teepo win fights. Eight levels earn all four skills. Each is taught only once, so if Ryu trains here too, decide who collects what." },
          { from: 'manor-grounds', levels: 'up', text: 'Finish his eight levels here. When the job is done, visit Mygas before you go home.' },
          { from: 'homecoming', levels: 'up', text: 'Collect from Mygas now. Anything Teepo has not learned by the time you reach the tree house is lost.' },
        ],
        later: 'Teepo leaves for good after the manor. His skills go to your skill notes, and giving them to someone else costs a Skill Ink. Nina joins soon and makes good use of Magic Ball and Typhoon.',
      },
    ],
  },
  {
    id: 'nina',
    name: 'Nina',
    role: 'Attack magic',
    joins: 'wyndian-catacombs',
    joinLevel: 5,
    builds: [
      {
        name: 'Mage',
        goal: 'High AP and Int for her spells, without dying to every hit.',
        steps: [
          { from: 'wyndian-catacombs', levels: 'low', master: null, text: 'She joins at level 5 with Cyclone, Frost and Jolt. No master can reach her yet, so let Ryu do the fighting and protect her with the Defense formation.' },
          { from: 'wyndia', levels: 'up', master: 'durandal', text: "Three levels with Durandal teach Backhand, which a much better magic master asks for later. He changes no stats, so stop at three if you can." },
          { from: 'genmel', levels: 'low', text: "Once she has Backhand, slow down. Masters who add real AP and Int come later. If you left before collecting it, don't change master or the levels are lost." },
          { from: 'foot-of-boumore', levels: 'low', text: 'Trade fish for the Crepe Cape. Good armor keeps her alive without spending levels.' },
        ],
        later: "When the road back to Yraall opens, Mygas suits her: Magic Ball and Typhoon if Teepo didn't learn them. Then Fahl in Genmel for 8 to 10 levels of HP and Defense, and Emitai for AP and Int. Backhand unlocks Hondara. Deis comes last, and is the best of all for magic.",
      },
    ],
  },
];

export const CHARACTER_BY_ID = new Map(CHARACTERS.map((c) => [c.id, c]));
