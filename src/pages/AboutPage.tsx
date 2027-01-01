import { CONTACT_URL } from '../components/Notice';
import { Win } from '../components/ui';
import { ALL_ENTRIES, COVERAGE } from '../data';
import { IMAGES } from '../data/images';
import { SOURCES } from '../data/sources';

export function AboutPage() {
  const count = (v: string) => ALL_ENTRIES.filter((e) => e.verification === v).length;
  const unconfirmed = ALL_ENTRIES.filter((e) => e.missability === 'unconfirmed').length;
  return (
    <div className="grid gap-4">
      <Win>
        <h1>About</h1>
        <p className="mt-1">
          A fan-made companion for Breath of Fire III, here to help people find this game or come back to it. It covers {COVERAGE}{' '}
          so far.
        </p>
        <p className="mt-2">It is free, has no ads and collects nothing. Your progress stays on your own device.</p>
      </Win>
      <Win title="How sure we are">
        <p>
          Every fact comes from published guides, and the wording is our own. Of {ALL_ENTRIES.length} entries, {count('verified')} are
          backed by two or more guides, {count('single-source')} by only one, and on {count('conflicting')} the guides disagree. Each
          entry says which.
        </p>
        <p className="mt-2">
          No guide says whether you can return for {unconfirmed} of them later. We ask you to take those now rather than guess.
        </p>
      </Win>
      <Win title="Thanks to these guides" className="pb-1">
        <ul className="rows -mt-2">
          {Object.values(SOURCES).map((s) => (
            <li key={s.id} className="py-2">
              {s.url ? (
                <a className="underline" href={s.url} target="_blank" rel="noreferrer">
                  {s.title}
                </a>
              ) : (
                s.title
              )}{' '}
              by {s.author}
              <span className="block text-sm text-ink-3">{s.note}</span>
            </li>
          ))}
        </ul>
        <p className="recline pb-2">
          The lore also draws on the game's own dialogue, as recorded in the{' '}
          <a className="underline" href="https://lparchive.org/Breath-of-Fire-III/" target="_blank" rel="noreferrer">
            Let's Play Archive
          </a>
          , and on the{' '}
          <a className="underline" href="https://bof.fandom.com/wiki/Breath_of_Fire_III" target="_blank" rel="noreferrer">
            Breath of Fire Wiki
          </a>
          . Build advice also draws on{' '}
          <a className="underline" href="https://wetjunk.blogspot.com/2019/03/breath-of-fire-3-strats.html" target="_blank" rel="noreferrer">
            Breath of Fire 3 Strats
          </a>{' '}
          and{' '}
          <a className="underline" href="https://almarsguides.com/retro/walkthroughs/ps1/games/breathoffireiii/masters/" target="_blank" rel="noreferrer">
            Almar's Guides
          </a>
          .
        </p>
      </Win>
      <Win title="Pictures">
        <p>
          The official artwork and screenshots belong to Capcom, and we claim no ownership of them. A place or character without a
          confirmed picture simply has none.
        </p>
        <ul className="mt-2 text-ink-2">
          {Object.values(IMAGES).map((i) => (
            <li key={i.file}>
              {i.alt}. <span className="text-ink-3">{i.note}.</span>
            </li>
          ))}
        </ul>
        <p className="mt-2">
          If you hold the rights to something here and want it changed or taken down,{' '}
          <a className="underline" href={CONTACT_URL} target="_blank" rel="noreferrer">
            tell us
          </a>{' '}
          and we will act quickly.
        </p>
      </Win>
      <Win title="Licence">
        <p>
          The code and original writing are shared under the PolyForm Noncommercial License 1.0.0. That licence does not cover
          Capcom's artwork, screenshots, names or story.
        </p>
      </Win>
    </div>
  );
}
