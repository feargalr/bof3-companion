import { GENE_BY_ID } from '../data/genes';
import { progressStore } from '../lib/progress';
import { href } from '../lib/router';
import type { Boss } from '../types/game';
import { Lab, Win } from './ui';

export function BossCard({ bosses, level }: { bosses: Boss[]; level?: string }) {
  return (
    <Win title={bosses.length > 1 ? 'Bosses' : 'Boss'}>
      {level && (
        <p className="mb-3">
          <Lab>LV</Lab> {level}
        </p>
      )}
      <ul className="grid gap-4">
        {bosses.map((b) => (
          <li key={b.name}>
            <div className="foes mb-2">
              <div className="foe">
                <h3 className="text-white">{b.name}</h3>
                {b.hp && (
                  <span>
                    <Lab>HP</Lab> {b.hp}
                  </span>
                )}
                <i />
              </div>
            </div>
            <p>{b.advice}</p>
            <p className="mt-1 text-ink-2">
              <Lab>Uses</Lab> {b.attacks.join(', ')}
            </p>
            {b.steal && (
              <p className="text-ink-2">
                <Lab>Steal</Lab> {b.steal}
              </p>
            )}
            {b.caveat && <p className="mt-1 text-sm text-ink-3">{b.caveat}</p>}
            {b.splice && (
              <a href={href({ name: 'genes' })} className="btn mt-2" onClick={() => progressStore.setSplice(b.splice!)}>
                Try {b.splice.map((g) => GENE_BY_ID.get(g)!.name).join(' + ')}
              </a>
            )}
          </li>
        ))}
      </ul>
    </Win>
  );
}
