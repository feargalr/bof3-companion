import { GENES, TOTAL_GENES } from '../data/genes';
import type { ProgressState } from '../lib/progress';
import { href } from '../lib/router';
import { Gem } from './Gem';
import { Win } from './ui';

/** All eighteen genes at a glance; the ones you hold are lit. Links to the Genes page. */
export function GeneStrip({ state }: { state: ProgressState }) {
  const have = GENES.filter((g) => g.id in state.genes).length;
  return (
    <Win title="Dragon genes" right={`${have}/${TOTAL_GENES}`}>
      <a href={href({ name: 'genes' })} className="strip" aria-label={`${have} of ${TOTAL_GENES} genes found. Open the Genes page`}>
        {Array.from({ length: TOTAL_GENES }, (_, i) => {
          const g = GENES[i];
          return (
            <span key={i} className="slot grid min-h-11 place-items-center py-0.5">
              <Gem gene={g && g.id in state.genes ? g.id : undefined} />
            </span>
          );
        })}
      </a>
    </Win>
  );
}
