import type { ReactNode } from 'react';
import { imageById } from '../data/images';
import { missableBadge } from '../lib/labels';
import type { Missability, MissableKind } from '../types/game';

function Leaf() {
  return (
    <svg viewBox="0 0 11 11" aria-hidden="true" className="leaf">
      <path fill="#4d4a36" d="M0 5h2V3h2V1h3v1h2v2H8V3H6v2h5v2H6v2h2V8h1v2H7v1H4V9H2V7H0z" />
      <path fill="#c9c79d" d="M4 4h1v1H4zM4 7h1v1H4z" />
    </svg>
  );
}

/** Takes the leaf's place in Wyndia, home of the Wing Clan. Drawn one pixel per letter: light, mid, dark. */
const WING = [
  'LL.........',
  'MLLLL......',
  '.MMLLLLL...',
  'LLMMMLLLLL.',
  '.MLLLMMLLLL',
  '..MMLLLMLLD',
  '.LLMMLLLLDD',
  '..MMLLLLDD.',
  '...LMMLDD..',
  '....MLDD...',
  '.....D.....',
];
const WING_PATHS = Object.entries({ L: '#fff8e0', M: '#8f9cba', D: '#4a5578' }).map(([key, fill]) => ({
  fill,
  d: WING.flatMap((row, y) => [...row].map((c, x) => (c === key ? `M${x} ${y}h1v1h-1z` : ''))).join(''),
}));

function Wing() {
  return (
    <svg viewBox="0 0 11 11" aria-hidden="true" className="wing">
      {WING_PATHS.map((p) => (
        <path key={p.fill} {...p} />
      ))}
    </svg>
  );
}

/** Metal title bar across the top of a slate window. */
export function Plate({ title, right, children }: { title?: string; right?: ReactNode; children?: ReactNode }) {
  return (
    <div className="plate">
      <Leaf />
      <Wing />
      <div>
        {children ?? (
          <>
            <h2>{title}</h2>
            {right !== undefined && <span>{right}</span>}
          </>
        )}
      </div>
      <Wing />
      <Leaf />
    </div>
  );
}

export function Win({
  title,
  right,
  children,
  className = '',
}: {
  title?: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`win ${className}`} aria-label={title}>
      {title && <Plate title={title} right={right} />}
      {children}
    </section>
  );
}

export function Bar({ pct, label }: { pct: number; label?: string }) {
  const a11y = label
    ? { role: 'progressbar', 'aria-label': label, 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100 }
    : { 'aria-hidden': true };
  return (
    <span className="bar flex-1" {...a11y}>
      <i style={{ width: `${pct}%` }} />
    </span>
  );
}

/** Orange stat label, as in the game's menus. */
export const Lab = ({ children }: { children: ReactNode }) => <span className="lab">{children}</span>;

export function Tick({ on }: { on: boolean }) {
  return (
    <span className="box grid place-items-center" aria-hidden="true">
      {on && (
        <svg viewBox="0 0 11 11" width="22" height="22" shapeRendering="crispEdges">
          <path d="M1 5h2v2h1v1h1V7h1V5h1V4h1V2h2v2H9v2H8v2H7v2H4V9H3V8H2V7H1z" fill="#4fd860" />
        </svg>
      )}
    </span>
  );
}

export function CheckBox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="grid size-11 shrink-0 place-items-center"
    >
      <Tick on={checked} />
    </button>
  );
}

export function MissableBadge({ missability, kind }: { missability: Missability; kind?: MissableKind }) {
  const text = missableBadge(missability, kind);
  return text && <span className={`chip ${missability === 'temporary' ? 'text-ink-2' : 'text-warn'}`}>{text}</span>;
}

/** A confirmed picture, or nothing at all. */
export function Picture({ id, className = '' }: { id?: string; className?: string }) {
  const img = id ? imageById(id) : undefined;
  if (!img) return null;
  return (
    <img
      src={`${import.meta.env.BASE_URL}${img.file}`}
      alt={img.alt}
      width={img.width}
      height={img.height}
      className={className}
    />
  );
}
