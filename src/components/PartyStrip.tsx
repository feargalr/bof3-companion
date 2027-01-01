import { CHARACTER_BY_ID } from '../data/party';
import type { ProgressState } from '../lib/progress';
import { href } from '../lib/router';
import { masterOf, readySkills } from '../lib/training';
import type { CharacterId } from '../types/game';
import { Lab, Picture, Win } from './ui';

export function PartyStrip({ ids, state }: { ids: CharacterId[]; state: ProgressState }) {
  return (
    <Win title="Party and masters">
      <ul className="grid grid-cols-3 gap-2">
        {ids.map((id) => {
          const c = CHARACTER_BY_ID.get(id)!;
          const t = state.party[id];
          const ready = readySkills(t, state.learned).length > 0;
          return (
            <li key={id}>
              <a href={href({ name: 'party' })} className="slot grid h-full content-center justify-items-center gap-0.5 px-1 py-2 text-center">
                <Picture id={c.imageId} className="pf face mb-1 h-[98px] w-[78px]" />
                <b className="px">{c.name}</b>
                <span className="px">
                  <Lab>LV</Lab> {t.level}
                </span>
                <span className={`text-sm ${ready ? 'text-gold' : 'text-ink-3'}`}>
                  {ready ? 'Skill ready' : (masterOf(t)?.name ?? 'No master')}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </Win>
  );
}
