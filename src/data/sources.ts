import type { Source, SourceId } from '../types/game';

const gamefaqs = (n: number) => `https://gamefaqs.gamespot.com/psp/928759-breath-of-fire-iii/faqs/${n}`;

export const SOURCES: Record<SourceId, Source> = {
  davidk5: { id: 'davidk5', title: 'Guide and Walkthrough', author: 'DavidK5', url: gamefaqs(18685), note: 'Main reference for items, enemies and bosses.' },
  tricrokra: { id: 'tricrokra', title: 'Guide and Walkthrough', author: 'Tricrokra', url: gamefaqs(12039), note: 'Step-by-step cross-check of items and routes.' },
  hlapierre: { id: 'hlapierre', title: 'Guide and Walkthrough', author: 'HLaPierre', url: gamefaqs(3732), note: 'Story order, enemy steals and gene locations.' },
  qumarsh: { id: 'qumarsh', title: 'Guide and Walkthrough', author: 'QuMarsh', url: gamefaqs(3731), note: 'Supporting detail. Never relied on alone for item names.' },
  kixer: { id: 'kixer', title: 'Masters FAQ', author: 'Kixer', url: gamefaqs(17594), note: 'Master bonuses, skills and levels.' },
  raiu: { id: 'raiu', title: 'Dragon Guide', author: 'Raiu', note: 'What each gene mix becomes.' },
  electrospecter: { id: 'electrospecter', title: 'Fishing FAQ', author: 'ElectroSpecter', url: gamefaqs(40847), note: 'Fishing spots, bait and Manillo trades.' },
  testa: { id: 'testa', title: 'Ability and Skill FAQ', author: 'Andrew Testa', note: 'What each skill does.' },
  manual: { id: 'manual', title: 'Game manual', author: 'Capcom', note: 'Menus and how skills and masters work.' },
};
