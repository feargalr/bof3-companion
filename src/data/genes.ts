import type { GeneId } from '../types/game';

export interface Gene {
  id: GeneId;
  name: string;
  ap: number;
  effect: string;
  /** Where it is. Spoiler-gated in the UI. */
  where: string;
  /** Handed over by the story, so it can't be missed. */
  story?: boolean;
  /** Pixel crystal: symbol colour and path in a 100x120 box. */
  hue: string;
  glyph: string;
}

export const TOTAL_GENES = 18;

/** The childhood genes, in the order you meet them. The other ten are added with the areas that hold them. */
export const GENES: Gene[] = [
  { id: 'flame', name: 'Flame', ap: 5, effect: 'Adds fire claws and breath.', where: 'Yours automatically when Ryu first transforms in the story.', story: true, hue: '#ff8a4a', glyph: 'M50 30c16 18 22 28 18 42-3 10-10 16-18 16s-16-6-18-16c-2-9 3-16 8-22 1 6 3 8 6 9 2-10 0-18 4-29z' },
  { id: 'defender', name: 'Defender', ap: 8, effect: 'A tougher body, with Counter.', where: 'Yours automatically after the escape down Mt. Boumore.', story: true, hue: '#8fd08a', glyph: 'M50 32l22 8c1 22-6 38-22 48-16-10-23-26-22-48z' },
  { id: 'reverse', name: 'Reverse', ap: 3, effect: 'Flips other genes. Fire becomes ice.', where: 'The [?] area at the foot of Mt. Boumore, on the east side.', hue: '#f0e6d0', glyph: 'M28 54c4-16 24-22 36-10l6-6 2 22-22-2 7-7c-7-6-16-4-19 5zM72 68c-4 16-24 22-36 10l-6 6-2-22 22 2-7 7c7 6 16 4 19-5z' },
  { id: 'thorn', name: 'Thorn', ap: 8, effect: 'Strengthens whatever it is mixed with.', where: "The crash site, after the ride out of Momo's Tower.", hue: '#c8d85e', glyph: 'M46 90c0-14-2-20-16-28 10 0 14 2 17 6 0-16-3-22-13-32 14 4 18 12 20 22 3-8 6-14 16-18-6 10-10 18-12 32 4-5 8-7 14-7-12 8-16 14-17 25z' },
  { id: 'frost', name: 'Frost', ap: 5, effect: 'Adds ice claws and breath.', where: 'Beside the house under the bridge at Maekyss Gorge.', hue: '#9fe6ff', glyph: 'M47 32h6v14l10-8 3 5-10 9 13-1v6l-13-1 10 9-3 5-10-8v22h-6V62l-10 8-3-5 10-9-13 1v-6l13 1-10-9 3-5 10 8z' },
  { id: 'thunder', name: 'Thunder', ap: 5, effect: 'Adds lightning claws and breath.', where: 'The beach behind the house north-west of Rhapala.', hue: '#ffe45c', glyph: 'M56 30L32 64h14l-6 26 28-36H53z' },
  { id: 'eldritch', name: 'Eldritch', ap: 8, effect: 'Adds healing and big spells.', where: 'The roof of the lighthouse near Rhapala.', hue: '#ff9fce', glyph: 'M50 34c14 0 24 14 28 24-4 10-14 24-28 24S26 68 22 58c4-10 14-24 28-24zm0 11a13 13 0 100 26 13 13 0 000-26zm0 7a6 6 0 110 12 6 6 0 010-12z' },
  { id: 'miracle', name: 'Miracle', ap: 16, effect: 'Turns Ryu into something huge.', where: 'The third cavern of Mt. Zublo.', hue: '#ffffff', glyph: 'M50 28l6 20 18-8-10 17 18 7-20 4 5 20-17-12-17 12 5-20-20-4 18-7-10-17 18 8z' },
];

export const GENE_BY_ID = new Map(GENES.map((g) => [g.id, g]));

export interface FormRecipe {
  form: string;
  genes: GeneId[];
  how: string;
}

export const FORMS: FormRecipe[] = [
  { form: 'Whelp', genes: ['flame'], how: 'Any single gene' },
  { form: 'Dragon', genes: ['flame', 'thorn'], how: 'Two ability genes, or one with Thorn' },
  { form: 'Trygon', genes: ['flame', 'frost', 'thunder'], how: 'Flame, Frost and Thunder' },
  { form: 'Behemoth', genes: ['miracle'], how: 'Miracle' },
  { form: 'Wildfire', genes: ['miracle', 'thorn', 'reverse'], how: 'Miracle, Thorn and Reverse' },
];
