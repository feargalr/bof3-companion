import { GENE_BY_ID } from '../data/genes';
import type { GeneId } from '../types/game';

export const MAX_SPLICE = 3;

export interface SpliceResult {
  form: string;
  /** Total AP to transform. */
  cost: number;
  /** AP drained each turn: half the cost, rounded up. */
  perTurn: number;
  /** HP as a percentage of Ryu's own; null when the guides don't give a figure. */
  hp: number | null;
  moves: string[];
  geneMoves: string[];
}

const ABILITY: GeneId[] = ['flame', 'frost', 'thunder', 'defender', 'eldritch'];

/** What a mix of the childhood genes produces, following Raiu's Dragon Guide. */
export function resolveSplice(sel: GeneId[]): SpliceResult | null {
  if (!sel.length) return null;
  const has = (g: GeneId) => sel.includes(g);
  const cost = sel.reduce((sum, g) => sum + GENE_BY_ID.get(g)!.ap, 0);
  const result = (form: string, hp: number | null, moves: string[], geneMoves: string[] = []): SpliceResult => ({
    form,
    hp,
    cost,
    perTurn: Math.ceil(cost / 2),
    moves,
    geneMoves,
  });

  if (has('flame') && has('frost') && has('thunder')) {
    return result('Trygon', 220, ['Dragon Breath', 'Snap'], ['Flame Breath', 'Frost Breath', 'Thunder Breath']);
  }
  if (has('miracle') && has('thorn') && has('reverse')) return result('Wildfire', 10, ['Whelp Breath', 'Charge']);

  const abilities = ABILITY.filter(has).length;
  let form = 'Whelp';
  let hp: number | null = 120;
  let moves = ['Whelp Breath', 'Blind'];
  if (has('miracle')) {
    form = 'Behemoth';
    moves = ['Meteor Strike', 'Blitz', 'Charge'];
    if (has('defender')) hp = has('reverse') ? 250 : 360;
    else hp = has('reverse') ? 280 : 330;
  } else if (abilities >= 2 || (abilities === 1 && has('thorn') && !has('reverse'))) {
    form = 'Dragon';
    moves = ['Dragon Breath', 'Snap'];
    if (has('reverse')) hp = null;
    else if (has('defender')) hp = has('thorn') ? 240 : 210;
    else hp = 180;
  } else if (has('defender')) {
    if (has('reverse')) hp = has('thorn') ? null : 100;
    else hp = 150;
  }

  let fire = has('flame');
  let ice = has('frost');
  let bolt = has('thunder');
  if (fire && ice) fire = ice = false; // they cancel out
  if (has('reverse')) {
    [fire, ice] = [ice, fire];
    bolt = false;
  }
  const magic = has('eldritch') && !has('reverse');
  const geneMoves: string[] = [];
  const element = (name: string, spell: string) =>
    geneMoves.push(`${name} Claw`, `${name} Breath`, ...(magic ? [spell] : []));
  if (fire) element('Flame', 'Inferno');
  if (ice) element('Frost', 'Blizzard');
  if (bolt) element('Thunder', 'Myollnir');
  if (has('defender')) geneMoves.push('Counter');
  if (magic) geneMoves.push('Remedy', 'Restore', 'Vitalize');
  return result(form, hp, moves, geneMoves);
}

/** Add or remove a gene. A fourth gene pushes out the oldest. */
export function toggleInSplice(sel: GeneId[], id: GeneId): GeneId[] {
  if (sel.includes(id)) return sel.filter((g) => g !== id);
  return [...sel, id].slice(-MAX_SPLICE);
}
