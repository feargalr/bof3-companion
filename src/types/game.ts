import type { RegionId } from '../data/regions';

/**
 * Game-content schema. Content lives in src/data and is kept separate from
 * application logic. Entry, gene, master and skill IDs are persisted in
 * localStorage, so once an ID ships it must never change.
 */

/** 1 = Childhood, 2 = the second half of the game (its name is a spoiler, so the UI hides it). */
export type PartNumber = 1 | 2;

export type Category =
  | 'treasure' // chest, bag, cabinet or other visible pickup
  | 'hidden-item' // needs a kick, a slide or a turn of the camera
  | 'key-item'
  | 'gene' // dragon gene
  | 'master'
  | 'skill' // enemy skill learned with Examine
  | 'steal'
  | 'shop'
  | 'fishing'
  | 'minigame'
  | 'sidequest';

/**
 * - permanent: the chance closes for good at a known story point.
 * - temporary: closes for a while but returns later.
 * - none: stays available.
 * - conditional: depends on a choice or prerequisite.
 * - unconfirmed: the guides don't say whether you can come back.
 */
export type Missability = 'permanent' | 'temporary' | 'none' | 'conditional' | 'unconfirmed';

export type MissableKind =
  | 'unique' // the only one, or strictly limited
  | 'pickup' // this pickup goes, but the item exists elsewhere
  | 'steal' // a one-time steal from a boss
  | 'event'
  | 'opportunity';

/**
 * - verified: two or more guides agree.
 * - single-source: stated by one guide and not contradicted.
 * - conflicting: guides disagree on something that matters (see caveats).
 */
export type Verification = 'verified' | 'single-source' | 'conflicting';

export type SourceId =
  | 'davidk5'
  | 'hlapierre'
  | 'qumarsh'
  | 'tricrokra'
  | 'kixer'
  | 'raiu'
  | 'electrospecter'
  | 'testa'
  | 'manual';

export type WarningPriority = 'critical' | 'important' | 'optional';

export type GeneId = 'flame' | 'defender' | 'reverse' | 'thorn' | 'frost' | 'thunder' | 'eldritch' | 'miracle';
export type MasterId = 'mygas' | 'bunyan' | 'durandal';
export type CharacterId = 'ryu' | 'rei' | 'teepo' | 'nina';

export interface ImageRef {
  /** Key into src/data/images.ts. */
  imageId: string;
}

export interface ChecklistEntry {
  /** Stable, unique, never reused: p{part}.{area}.{entry} */
  id: string;
  name: string;
  category: Category;
  areaId: string;
  spot?: string;
  description: string;
  locationDetails?: string;
  requirements?: string[];
  missability: Missability;
  missableKind?: MissableKind;
  /** e.g. "Before you leave the first cavern" */
  lastOpportunity?: string;
  /** Area whose departure closes this entry, when it isn't the entry's own. */
  closesWithArea?: string;
  priority?: WarningPriority;
  caveats?: string[];
  requires?: string[];
  spoilerText?: string;
  /** Skills only: who teaches it, and the areas where you meet them. */
  learnFrom?: { enemy: string; areas: string[] }[];
  /** Gene entries only: which gene, so ticking here and on the Genes page stay in step. */
  gene?: GeneId;
  verification: Verification;
  sources: SourceId[];
}

export interface Boss {
  name: string;
  /** Left out when no guide gives a figure. */
  hp?: number;
  attacks: string[];
  steal?: string;
  advice: string;
  /** Splice to suggest once Ryu can transform. */
  splice?: GeneId[];
  caveat?: string;
}

export interface Area {
  id: string;
  part: PartNumber;
  /** 1-based, contiguous within the part. */
  order: number;
  region: RegionId;
  location: string;
  /** Shorter name for lists of where enemies live. */
  place?: string;
  /** Shown instead of `location` until revealed, when the name itself is a spoiler. */
  hiddenLocation?: string;
  visit: string;
  chapter: string;
  summary: string;
  /** World, history and story set-up. Nothing beyond what you could know on arriving. */
  lore: string[];
  /** History the story only reveals later. Always behind a spoiler button. */
  loreLater?: string[];
  /** Story steps, in order. */
  route: string[];
  party: CharacterId[];
  image?: ImageRef;
  /** Screenshots from this part of the story. */
  scenes?: { imageId: string; caption: string }[];
  bosses?: Boss[];
  /** What the guides suggest you be at, if they say. */
  level?: string;
  departure?: { trigger: string; consequence: string };
  tips?: string[];
  entries: ChecklistEntry[];
}

export interface Part {
  number: PartNumber;
  title: string;
  areas: Area[];
  available: boolean;
}

export interface Source {
  id: SourceId;
  title: string;
  author: string;
  url?: string;
  note: string;
}
