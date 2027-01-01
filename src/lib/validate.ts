import { imageById } from '../data/images';
import { CHARACTERS, MASTERS } from '../data/party';
import type { Area, ChecklistEntry } from '../types/game';

/**
 * Data checks shared by `npm run validate` and the tests, for the mistakes
 * TypeScript can't catch: IDs, ordering, cross references and missing notes.
 */
const SLUG = /^[a-z0-9-]+$/;

export function validateData(areas: Area[]): string[] {
  const issues: string[] = [];
  const check = (ok: unknown, where: string, message: string) => {
    if (!ok) issues.push(`${where}: ${message}`);
  };

  const areaOrder = new Map(areas.map((a, i) => [a.id, i]));
  const entries = new Map<string, ChecklistEntry>();
  check(areaOrder.size === areas.length, 'areas', 'duplicate area id');

  const counts = new Map<number, number>();
  for (const a of areas) {
    const n = (counts.get(a.part) ?? 0) + 1;
    counts.set(a.part, n);
    check(SLUG.test(a.id), a.id, 'area id must be kebab-case');
    check(a.order === n, a.id, `order should be ${n}`);
    check(a.route.length > 0, a.id, 'no route');
    check(!a.image || imageById(a.image.imageId), a.id, `unknown image "${a.image?.imageId}"`);
    check(a.lore.length > 0, a.id, 'no lore');
    for (const s of a.scenes ?? []) check(imageById(s.imageId), a.id, `unknown image "${s.imageId}"`);
    for (const e of a.entries) {
      check(!entries.has(e.id), e.id, 'duplicate entry id');
      entries.set(e.id, e);
      const prefix = `p${a.part}.${a.id}.`;
      check(e.id.startsWith(prefix) && SLUG.test(e.id.slice(prefix.length)), e.id, 'malformed id');
      check(e.name.trim() && e.description.trim(), e.id, 'missing name or description');
      check((e.category === 'skill') === !!e.learnFrom?.length, e.id, 'skills, and only skills, need learnFrom');
      for (const l of e.learnFrom ?? []) {
        check(l.areas.length > 0 && l.areas.every((x) => areaOrder.has(x)), e.id, `unknown area for ${l.enemy}`);
      }
      check((e.category === 'gene') === !!e.gene, e.id, 'genes, and only genes, need a gene id');
      check(e.sources.length > 0, e.id, 'needs a source');
      check(e.verification !== 'conflicting' || e.caveats?.length, e.id, 'must explain the disagreement in caveats');
      if (e.missability === 'permanent' || e.missability === 'conditional') {
        check(e.lastOpportunity && e.missableKind, e.id, `${e.missability} entries need lastOpportunity and missableKind`);
      }
    }
  }

  const orderOf = (areaId: string) => areaOrder.get(areaId) ?? -1;
  for (const e of entries.values()) {
    for (const r of e.requires ?? []) {
      const dep = entries.get(r);
      check(dep && dep.id !== e.id, e.id, `requires unknown entry "${r}"`);
      check(!dep || orderOf(dep.areaId) <= orderOf(e.areaId), e.id, `requires "${r}" from a later area`);
    }
    if (e.closesWithArea) {
      check(orderOf(e.closesWithArea) >= orderOf(e.areaId), e.id, `bad closesWithArea "${e.closesWithArea}"`);
    }
  }

  for (const m of MASTERS) check(areaOrder.has(m.fromArea), m.name, `unknown area "${m.fromArea}"`);
  for (const c of CHARACTERS) {
    check(areaOrder.has(c.joins), c.name, `unknown area "${c.joins}"`);
    for (const b of c.builds) {
      for (const s of b.steps) {
        const m = s.master && MASTERS.find((x) => x.id === s.master);
        check(!m || orderOf(m.fromArea) <= orderOf(s.from), `${c.name}, ${b.name}`, `recommends ${s.master} before they can be reached`);
      }
      const order = b.steps.map((s) => areaOrder.get(s.from) ?? -1);
      check(b.steps[0]?.from === c.joins, `${c.name}, ${b.name}`, 'first step must start where they join');
      check(order.every((n, i) => n > (order[i - 1] ?? -1)), `${c.name}, ${b.name}`, 'steps out of order or in an unknown area');
    }
    check(!c.leavesAfter || orderOf(c.leavesAfter) >= orderOf(c.joins), c.name, `bad leavesAfter "${c.leavesAfter}"`);
    check(!c.imageId || imageById(c.imageId), c.name, `unknown image "${c.imageId}"`);
  }
  return issues;
}
