import { useSyncExternalStore } from 'react';
import { ENTRY_BY_ID, GENE_ENTRY } from '../data';
import { CHARACTERS, ALL_SKILLS, CHARACTER_BY_ID, MASTER_BY_ID, type Character } from '../data/party';
import { GENE_BY_ID } from '../data/genes';
import type { CharacterId, GeneId, MasterId } from '../types/game';
import { MAX_LEVEL, newTrainee, withLevel, withMaster, type Learned, type Trainee } from './training';
import { MAX_SPLICE } from './splice';

/**
 * Progress store backed by localStorage. Completion is keyed by stable entry
 * IDs, so content updates never reset progress. IDs that no longer exist in the
 * dataset are kept (they're harmless and may come back), just not counted.
 */

export const STORAGE_KEY = 'bof3-companion/progress/v1';
export const SCHEMA_VERSION = 1;

export type SpoilerMode = 'safe' | 'all';

export interface Settings {
  spoilers: SpoilerMode;
  hideCompleted: boolean;
  /** Names and locations of the childhood genes, hidden until asked for. */
  showGenes: boolean;
}

export interface ProgressState {
  version: typeof SCHEMA_VERSION;
  /** entry id -> epoch ms when ticked */
  completed: Record<string, number>;
  lastAreaId?: string;
  /** Highest play-order index the player has opened; drives spoiler gating. */
  furthestAreaIndex: number;
  /** Collapsed section keys, e.g. "mcneil:items" */
  collapsed: Record<string, true>;
  /** Areas whose walkthrough steps you have opened. */
  routesShown: Record<string, true>;
  /** gene id -> epoch ms when collected */
  genes: Partial<Record<GeneId, number>>;
  /** What's currently in the splice lab. */
  splice: GeneId[];
  party: Record<CharacterId, Trainee>;
  learned: Learned;
  settings: Settings;
}

export const DEFAULT_SETTINGS: Settings = { spoilers: 'safe', hideCompleted: false, showGenes: false };

export function emptyState(): ProgressState {
  return {
    version: SCHEMA_VERSION,
    completed: {},
    furthestAreaIndex: 0,
    collapsed: {},
    routesShown: {},
    genes: {},
    splice: [],
    party: Object.fromEntries(CHARACTERS.map((c) => [c.id, newTrainee(c.joinLevel)])) as Record<CharacterId, Trainee>,
    learned: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}

type Listener = () => void;

function safeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

const isGene = (v: unknown): v is GeneId => GENE_BY_ID.has(v as GeneId);
const isLevel = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= MAX_LEVEL;

function normaliseTrainee(raw: unknown, { builds: { length: builds }, joinLevel }: Character): Trainee {
  const base = newTrainee(joinLevel);
  if (!raw || typeof raw !== 'object') return base;
  const t = raw as Record<string, unknown>;
  if (isLevel(t.level)) base.level = t.level;
  if (MASTER_BY_ID.has(t.master as MasterId)) base.master = t.master as MasterId;
  base.since = isLevel(t.since) ? Math.min(t.since, base.level) : base.level;
  if (Number.isInteger(t.build) && (t.build as number) >= 0 && (t.build as number) < builds) base.build = t.build as number;
  return base;
}

/** Coerce anything read from storage into a valid state, dropping junk. */
export function normaliseState(raw: unknown): ProgressState {
  const base = emptyState();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;
  if (r.completed && typeof r.completed === 'object') {
    for (const [k, v] of Object.entries(r.completed as Record<string, unknown>)) {
      if (typeof k === 'string' && k.length <= 200 && typeof v === 'number' && Number.isFinite(v)) {
        base.completed[k] = v;
      }
    }
  }
  if (typeof r.lastAreaId === 'string') base.lastAreaId = r.lastAreaId;
  if (typeof r.furthestAreaIndex === 'number' && r.furthestAreaIndex >= 0) {
    base.furthestAreaIndex = Math.floor(r.furthestAreaIndex);
  }
  if (r.routesShown && typeof r.routesShown === 'object') {
    for (const [k, v] of Object.entries(r.routesShown as Record<string, unknown>)) {
      if (v === true) base.routesShown[k] = true;
    }
  }
  if (r.collapsed && typeof r.collapsed === 'object') {
    for (const [k, v] of Object.entries(r.collapsed as Record<string, unknown>)) {
      if (v === true) base.collapsed[k] = true;
    }
  }
  if (r.settings && typeof r.settings === 'object') {
    const s = r.settings as Record<string, unknown>;
    if (s.spoilers === 'safe' || s.spoilers === 'all') base.settings.spoilers = s.spoilers;
    if (typeof s.hideCompleted === 'boolean') base.settings.hideCompleted = s.hideCompleted;
    if (typeof s.showGenes === 'boolean') base.settings.showGenes = s.showGenes;
  }
  if (r.genes && typeof r.genes === 'object') {
    for (const [k, v] of Object.entries(r.genes as Record<string, unknown>)) {
      if (!isGene(k) || typeof v !== 'number' || !Number.isFinite(v)) continue;
      base.genes[k] = v;
      // A gene ticked before its area was written also counts as that area's entry.
      const entry = GENE_ENTRY.get(k)?.id;
      if (entry) base.completed[entry] ??= v;
    }
  }
  if (Array.isArray(r.splice)) base.splice = [...new Set(r.splice.filter(isGene))].slice(0, MAX_SPLICE);
  if (r.party && typeof r.party === 'object') {
    for (const c of CHARACTERS) base.party[c.id] = normaliseTrainee((r.party as Record<string, unknown>)[c.id], c);
  }
  if (r.learned && typeof r.learned === 'object') {
    for (const [k, v] of Object.entries(r.learned as Record<string, unknown>)) {
      if (ALL_SKILLS.some((x) => x.id === k) && CHARACTER_BY_ID.has(v as CharacterId)) base.learned[k] = v as CharacterId;
    }
  }
  return base;
}

export function createProgressStore(storage: Storage | null = safeStorage()) {
  let state: ProgressState = load();
  const listeners = new Set<Listener>();

  function load(): ProgressState {
    if (!storage) return emptyState();
    try {
      const text = storage.getItem(STORAGE_KEY);
      return text ? normaliseState(JSON.parse(text)) : emptyState();
    } catch {
      return emptyState();
    }
  }

  function persist() {
    if (!storage) return;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Quota exceeded or storage blocked: keep working in memory.
    }
  }

  function set(next: ProgressState) {
    state = next;
    persist();
    listeners.forEach((l) => l());
  }

  function updateTrainee(id: CharacterId, change: (t: Trainee) => Trainee) {
    set({ ...state, party: { ...state.party, [id]: change(state.party[id]) } });
  }

  return {
    getState: () => state,
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    isDone: (id: string) => id in state.completed,
    setDone(id: string, done: boolean) {
      if (done === id in state.completed) return;
      const completed = { ...state.completed };
      if (done) completed[id] = Date.now();
      else delete completed[id];
      const gene = ENTRY_BY_ID.get(id)?.gene;
      const genes = { ...state.genes };
      if (gene) {
        if (done) genes[gene] = Date.now();
        else delete genes[gene];
      }
      set({ ...state, completed, genes });
    },
    toggle(id: string) {
      this.setDone(id, !(id in state.completed));
    },
    visitArea(id: string, index: number) {
      if (state.lastAreaId === id && state.furthestAreaIndex >= index) return;
      set({ ...state, lastAreaId: id, furthestAreaIndex: Math.max(state.furthestAreaIndex, index) });
    },
    setCollapsed(key: string, collapsed: boolean) {
      const next = { ...state.collapsed };
      if (collapsed) next[key] = true;
      else delete next[key];
      set({ ...state, collapsed: next });
    },
    setRouteShown(areaId: string, shown: boolean) {
      const next = { ...state.routesShown };
      if (shown) next[areaId] = true;
      else delete next[areaId];
      set({ ...state, routesShown: next });
    },
    updateSettings(patch: Partial<Settings>) {
      set({ ...state, settings: { ...state.settings, ...patch } });
    },
    setGene(id: GeneId, collected: boolean) {
      const genes = { ...state.genes };
      const completed = { ...state.completed };
      const entry = GENE_ENTRY.get(id)?.id;
      if (collected) genes[id] = Date.now();
      else delete genes[id];
      if (entry) {
        if (collected) completed[entry] = Date.now();
        else delete completed[entry];
      }
      set({ ...state, genes, completed });
    },
    setSplice(splice: GeneId[]) {
      set({ ...state, splice });
    },
    setLevel(id: CharacterId, level: number) {
      updateTrainee(id, (t) => withLevel(t, level));
    },
    setMaster(id: CharacterId, master: MasterId | null) {
      updateTrainee(id, (t) => withMaster(t, master));
    },
    setBuild(id: CharacterId, build: number) {
      updateTrainee(id, (t) => ({ ...t, build }));
    },
    setLearned(skills: string[], who: CharacterId | null) {
      const learned = { ...state.learned };
      for (const s of skills) {
        if (who) learned[s] = who;
        else delete learned[s];
      }
      set({ ...state, learned });
    },
    replace(next: ProgressState) {
      set(normaliseState(next));
    },
    reset() {
      set(emptyState());
    },
    /** Re-read storage (e.g. another tab changed it). */
    reload() {
      set(load());
    },
  };
}

export type ProgressStore = ReturnType<typeof createProgressStore>;

export const progressStore = createProgressStore();

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) progressStore.reload();
  });
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(progressStore.subscribe, progressStore.getState, progressStore.getState);
}
