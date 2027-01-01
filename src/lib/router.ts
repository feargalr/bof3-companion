import { useSyncExternalStore } from 'react';
import type { ChecklistEntry } from '../types/game';

/**
 * Minimal hash router. Hash routing works under any GitHub Pages subpath
 * without a 404.html redirect, and survives offline reloads in the PWA.
 */

export type Route =
  | { name: 'journey' }
  | { name: 'area'; areaId: string; entryId?: string }
  | { name: 'genes' }
  | { name: 'skills'; entryId?: string }
  | { name: 'party' }
  | { name: 'search'; q?: string }
  | { name: 'progress' }
  | { name: 'about' };

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#\/?/, '');
  const [path, query = ''] = h.split('?');
  const params = new URLSearchParams(query);
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  switch (parts[0]) {
    case 'area':
      return parts[1]
        ? { name: 'area', areaId: parts[1], entryId: params.get('entry') ?? undefined }
        : { name: 'journey' };
    case 'search':
      return { name: 'search', q: params.get('q') ?? undefined };
    case 'skills':
      return { name: 'skills', entryId: params.get('entry') ?? undefined };
    case 'genes':
    case 'party':
    case 'progress':
    case 'about':
      return { name: parts[0] };
    default:
      return { name: 'journey' };
  }
}

export function href(route: Route): string {
  switch (route.name) {
    case 'journey':
      return '#/';
    case 'area':
      return `#/area/${encodeURIComponent(route.areaId)}${
        route.entryId ? `?entry=${encodeURIComponent(route.entryId)}` : ''
      }`;
    case 'skills':
      return route.entryId ? `#/skills?entry=${encodeURIComponent(route.entryId)}` : '#/skills';
    case 'search':
      return route.q ? `#/search?q=${encodeURIComponent(route.q)}` : '#/search';
    default:
      return `#/${route.name}`;
  }
}

/** Where an entry is listed: skills have their own page, everything else is on its area's. */
export const entryHref = (e: ChecklistEntry) =>
  e.category === 'skill' ? href({ name: 'skills', entryId: e.id }) : href({ name: 'area', areaId: e.areaId, entryId: e.id });

export function navigate(route: Route) {
  window.location.hash = href(route);
}

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}

const getHash = () => window.location.hash;

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, getHash, () => '');
  return parseHash(hash);
}
