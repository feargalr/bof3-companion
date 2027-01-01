import { useEffect, useLayoutEffect } from 'react';
import { BottomNav } from './components/BottomNav';
import { Notice } from './components/Notice';
import { UpdatePrompt } from './components/UpdatePrompt';
import { AREA_BY_ID, AREA_INDEX } from './data';
import { REGION_LOOK } from './data/regions';
import { useProgress } from './lib/progress';
import { href, useRoute, type Route } from './lib/router';
import { genesUnlocked, shownLocation } from './lib/spoilers';
import { AboutPage } from './pages/AboutPage';
import { AreaPage } from './pages/AreaPage';
import { GenesPage } from './pages/GenesPage';
import { JourneyPage } from './pages/JourneyPage';
import { PartyPage } from './pages/PartyPage';
import { ProgressPage } from './pages/ProgressPage';
import { SearchPage } from './pages/SearchPage';
import { SkillsPage } from './pages/SkillsPage';

const APP_TITLE = 'Breath of Fire III Companion';

export default function App() {
  const state = useProgress();
  const asked = useRoute();
  const route: Route = asked.name === 'genes' && !genesUnlocked(state) ? { name: 'journey' } : asked;
  const area = route.name === 'area' ? AREA_BY_ID.get(route.areaId) : undefined;
  const pageTitle =
    route.name === 'area'
      ? area && shownLocation(area, AREA_INDEX.get(area.id)!, state)
      : route.name === 'journey'
        ? undefined
        : route.name[0].toUpperCase() + route.name.slice(1);

  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} | ${APP_TITLE}` : APP_TITLE;
  }, [pageTitle]);

  // The look follows the area on screen, or the one you were last in.
  const place = area ?? AREA_BY_ID.get(state.lastAreaId ?? '');
  const look = place && REGION_LOOK.get(place.region);
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (look) root.dataset.look = look;
    else delete root.dataset.look;
    const page = getComputedStyle(root).getPropertyValue('--page').trim();
    if (page) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', page);
  }, [look]);

  // Area and skill pages manage their own scroll (deep links scroll to an entry).
  useEffect(() => {
    if (route.name !== 'area' && route.name !== 'skills') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [route.name]);

  return (
    <>
      {/* A button, not an anchor: "#main" would be read as a route by the hash router. */}
      <button
        type="button"
        onClick={() => document.getElementById('main')?.focus()}
        className="btn sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50"
      >
        Skip to content
      </button>
      {route.name !== 'journey' && route.name !== 'search' && (
        <div className="pt-safe mx-auto flex max-w-xl items-center justify-between gap-3 px-3">
          <a href={href({ name: 'journey' })} className="ttl px">{APP_TITLE}</a>
          <a href={href({ name: 'search' })} className="btn">
            Search
          </a>
        </div>
      )}
      <main id="main" tabIndex={-1} className="outline-none">
        {route.name === 'journey' && <JourneyPage />}
        <div className="mx-auto mt-3 max-w-xl px-3">
          {route.name === 'area' && <AreaPage key={route.areaId} areaId={route.areaId} entryId={route.entryId} />}
          {route.name === 'genes' && <GenesPage />}
          {route.name === 'skills' && <SkillsPage key={route.entryId ?? ''} entryId={route.entryId} />}
          {route.name === 'party' && <PartyPage />}
          {route.name === 'search' && <SearchPage key={route.q ?? ''} initialQuery={route.q} />}
          {route.name === 'progress' && <ProgressPage />}
          {route.name === 'about' && <AboutPage />}
        </div>
      </main>
      <footer className="pb-nav mx-auto mt-6 max-w-xl px-3">
        <Notice />
      </footer>
      <BottomNav route={route} />
      <UpdatePrompt />
    </>
  );
}
