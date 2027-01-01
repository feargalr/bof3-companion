import { ALL_AREAS } from '../data';
import { useProgress } from '../lib/progress';
import { href, type Route } from '../lib/router';
import { genesUnlocked } from '../lib/spoilers';

export function BottomNav({ route }: { route: Route }) {
  const state = useProgress();
  const tabs: { label: string; to: Route; names: Route['name'][] }[] = [
    { label: 'Journey', to: { name: 'journey' }, names: ['journey'] },
    { label: 'Checklist', to: { name: 'area', areaId: state.lastAreaId ?? ALL_AREAS[0].id }, names: ['area'] },
    { label: 'Skills', to: { name: 'skills' }, names: ['skills'] },
    ...(genesUnlocked(state) ? [{ label: 'Genes', to: { name: 'genes' } as Route, names: ['genes' as const] }] : []),
    { label: 'Party', to: { name: 'party' }, names: ['party'] },
    { label: 'Progress', to: { name: 'progress' }, names: ['progress', 'about'] },
  ];
  return (
    <nav aria-label="Main" className="nav">
      <ul>
        {tabs.map((t) => (
          <li key={t.label}>
            <a href={href(t.to)} aria-current={t.names.includes(route.name) ? 'page' : undefined}>
              {t.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
