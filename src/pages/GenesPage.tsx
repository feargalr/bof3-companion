import { Gem } from '../components/Gem';
import { GeneStrip } from '../components/GeneStrip';
import { CheckBox, Lab, Picture, Win } from '../components/ui';
import { AREA_INDEX, GENE_ENTRY } from '../data';
import { FORMS, GENES, GENE_BY_ID, TOTAL_GENES } from '../data/genes';
import { progressStore, useProgress } from '../lib/progress';
import { MAX_SPLICE, resolveSplice, toggleInSplice } from '../lib/splice';
import type { GeneId } from '../types/game';

export function GenesPage() {
  const state = useProgress();
  const { genes, splice } = state;
  const all = state.settings.showGenes || state.settings.spoilers === 'all';
  const has = (g: GeneId) => g in genes;
  // Genes you have, or whose area you've opened. The rest wait until asked for.
  const known = GENES.filter((g) => {
    const entry = GENE_ENTRY.get(g.id);
    return all || has(g.id) || (entry && AREA_INDEX.get(entry.areaId)! <= state.furthestAreaIndex);
  });
  const forms = FORMS.filter((f) => f.genes.every((id) => known.some((g) => g.id === id)));
  const pick = (g: GeneId) => progressStore.setSplice(toggleInSplice(splice, g));

  return (
    <div className="grid gap-4">
      <figure className="win shot">
        <Picture id="mine-chrysm" />
        <div>
          <h1>Dragon genes</h1>
          <p className="text-ink-2">
            Ryu turns into a dragon by mixing up to three genes. There are {TOTAL_GENES} to find, and one master will only
            teach you once you have them all.
          </p>
        </div>
      </figure>
      <GeneStrip state={state} />

      {!all && (
        <div className="say">
          <p>
            Each gene appears here when you reach its area. You can look ahead at the first {GENES.length}: their names, what they
            mix into and where they are. Place names count as mild spoilers.
          </p>
          <button type="button" className="btn main mt-3" onClick={() => progressStore.updateSettings({ showGenes: true })}>
            Show the first {GENES.length} genes
          </button>
        </div>
      )}
      {known.length > 0 && (
        <>
          <Win title="Splice lab" right={splice.length ? `${splice.length}/${MAX_SPLICE}` : undefined}>
            <div className="slots">
              {Array.from({ length: MAX_SPLICE }, (_, i) => {
                const g = splice[i] && GENE_BY_ID.get(splice[i])!;
                return g ? (
                  <button key={i} type="button" aria-label={`Remove ${g.name}`} onClick={() => pick(g.id)}>
                    <span className="brz">
                      <Gem gene={g.id} scale={2} />
                    </span>
                    {g.name}
                  </button>
                ) : (
                  <button key={i} type="button" disabled>
                    <span className="brz" />
                    Empty
                  </button>
                );
              })}
            </div>
            <Result splice={splice} missing={splice.filter((g) => !has(g))} />
          </Win>

          <Win title="Pick genes">
            <div className="pool">
              {known.map((g) => (
                <button key={g.id} type="button" className="slot" aria-pressed={splice.includes(g.id)} onClick={() => pick(g.id)}>
                  <Gem gene={g.id} />
                  <span>{g.name}</span>
                  <span>
                    <Lab>AP</Lab> {g.ap}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-ink-3">You can try any mix here, even with genes you haven't found.</p>
          </Win>

          <Win title="Where to find them" className="pb-1">
            <ul className="rows -mt-2 -ml-2">
              {known.map((g) => (
                <li key={g.id} className="flex items-start gap-1 py-1">
                  <CheckBox checked={has(g.id)} onChange={(v) => progressStore.setGene(g.id, v)} label={`${g.name} gene collected`} />
                  <p className="min-w-0 flex-1 py-1">
                    <span className="px text-gene">{g.name}</span> <span className="text-sm text-ink-3">{g.effect}</span>
                    <span className="block text-ink-2">{g.where}</span>
                    {g.story && <span className="block text-sm text-good">Can't be missed</span>}
                  </p>
                </li>
              ))}
            </ul>
          </Win>

          <Win title="Dragon forms">
            <ul className="grid gap-2">
              {forms.map((f) => (
                <li key={f.form}>
                  <button
                    type="button"
                    className="slot flex min-h-14 w-full items-center gap-3 px-3 py-1.5 text-left"
                    onClick={() => progressStore.setSplice(f.genes)}
                  >
                    <span className="flex-1">
                      <b className="px">{f.form}</b>
                      <span className="block text-sm text-ink-3">{f.how}</span>
                    </span>
                    <span className={`px ${f.genes.every(has) ? 'text-good' : 'text-ink-3'}`}>{f.genes.every(has) ? 'Ready' : 'Not yet'}</span>
                    <span className="px">
                      <Lab>AP</Lab> {resolveSplice(f.genes)!.cost}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Win>
          {all && <p className="say">The other {TOTAL_GENES - GENES.length} genes arrive with the areas that hold them.</p>}
        </>
      )}
    </div>
  );
}

function Result({ splice, missing }: { splice: GeneId[]; missing: GeneId[] }) {
  const r = resolveSplice(splice);
  if (!r) return <p className="mt-3 text-ink-2">Pick a gene below to see what Ryu becomes.</p>;
  return (
    <div aria-live="polite" className="mt-3">
      <div className="slot vine relative px-4 py-3">
        <p className="text-ink-2">Ryu becomes</p>
        <h3 className="big">{r.form}</h3>
      </div>
      <dl className="nums">
        {(
          [
            ['AP', ' cost', r.cost],
            ['AP', ' a turn', r.perTurn],
            ['HP', '', r.hp === null ? '?' : `${r.hp}%`],
          ] as const
        ).map(([stat, what, value]) => (
          <div key={stat + what} className="slot px-2 py-1">
            <dt>
              <Lab>{stat}</Lab>
              {what}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <ul className="tags">
        {r.moves.map((m) => (
          <li key={m}>{m}</li>
        ))}
        {r.geneMoves.map((m) => (
          <li key={m} className="g">
            {m}
          </li>
        ))}
      </ul>
      {r.hp === null && <p className="mt-2 text-sm text-ink-3">The guides don't give an HP figure for this mix.</p>}
      {splice.includes('reverse') && splice.includes('eldritch') && (
        <p className="mt-2 text-sm text-ink-3">One guide says Reverse cancels Eldritch's spells.</p>
      )}
      {missing.length > 0 && (
        <p className="mt-2 text-sm text-ink-3">Still to find: {missing.map((g) => GENE_BY_ID.get(g)!.name).join(', ')}.</p>
      )}
    </div>
  );
}
