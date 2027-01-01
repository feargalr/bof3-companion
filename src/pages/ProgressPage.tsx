import { useRef, useState } from 'react';
import { Bar, Win } from '../components/ui';
import { ALL_AREAS, ALL_ENTRIES, AREA_INDEX, ENTRY_BY_ID } from '../data';
import { TOTAL_GENES } from '../data/genes';
import { ALL_SKILLS } from '../data/party';
import { buildExport, exportFilename, parseImport } from '../lib/importExport';
import { SECTIONS } from '../lib/labels';
import { progressStore, useProgress, type ProgressState } from '../lib/progress';
import { href } from '../lib/router';
import { genesUnlocked, shownLocation } from '../lib/spoilers';
import { areaProgress, progressOf, sectionProgress, type Tally } from '../lib/stats';

const KNOWN_IDS = new Set(ENTRY_BY_ID.keys());

const tally = (done: number, total: number): Tally => ({ done, total, pct: Math.round((done / total) * 100) });

export function ProgressPage() {
  const state = useProgress();
  const { completed, settings } = state;
  const overall = progressOf(ALL_ENTRIES, completed);
  const bySection = sectionProgress(ALL_ENTRIES, completed);
  return (
    <div className="grid gap-4">
      <Win>
        <h1>Progress</h1>
        <p className="text-ink-2">
          {overall.done} of {overall.total} entries done, {overall.pct}% of the guide so far.
        </p>
        <ul className="mt-3 grid gap-3">
          {genesUnlocked(state) && <Row label="Dragon genes" t={tally(Object.keys(state.genes).length, TOTAL_GENES)} />}
          <Row label="Master skills" t={tally(Object.keys(state.learned).length, ALL_SKILLS.length)} />
          {SECTIONS.filter((s) => s.id !== 'genes' && bySection[s.id].total > 0).map((s) => (
            <Row key={s.id} label={s.title} t={bySection[s.id]} />
          ))}
        </ul>
      </Win>

      <Win title="By area">
        <ul className="grid gap-3">
          {ALL_AREAS.map((a) => (
            <Row
              key={a.id}
              label={`${a.order}. ${shownLocation(a, AREA_INDEX.get(a.id)!, state)}`}
              t={areaProgress(a, completed)}
              to={href({ name: 'area', areaId: a.id })}
            />
          ))}
        </ul>
      </Win>

      <Win title="Settings" className="pb-1">
        <div className="rows -mt-2">
          <Toggle
            label="Spoiler protection"
            description="Hides the details of places you haven't reached, and folds away spoiler notes."
            checked={settings.spoilers === 'safe'}
            onChange={(on) => progressStore.updateSettings({ spoilers: on ? 'safe' : 'all' })}
          />
          <Toggle
            label="Hide finished entries"
            description="Shows only what's left in each checklist."
            checked={settings.hideCompleted}
            onChange={(on) => progressStore.updateSettings({ hideCompleted: on })}
          />
        </div>
      </Win>

      <DataManagement state={state} />
      <a href={href({ name: 'about' })} className="btn">
        About, sources and pictures
      </a>
    </div>
  );
}

function Row({ label, t, to }: { label: string; t: Tally; to?: string }) {
  const body = (
    <>
      <span className="mb-1 flex justify-between gap-3">
        <span className="px">{label}</span>
        <span className="px shrink-0 text-gold">
          {t.done}/{t.total}
        </span>
      </span>
      <Bar pct={t.pct} label={label} />
    </>
  );
  return <li>{to ? <a href={to}>{body}</a> : body}</li>;
}

function Toggle({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center gap-3 py-2.5 text-left">
      <span className="min-w-0 flex-1">
        <span className="px">{label}</span>
        <span className="block text-sm text-ink-3">{description}</span>
      </span>
      <span className={`slot px w-12 py-1 text-center ${checked ? 'text-good' : 'text-ink-3'}`} aria-hidden="true">
        {checked ? 'On' : 'Off'}
      </span>
    </button>
  );
}

function DataManagement({ state }: { state: ProgressState }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pending, setPending] = useState<{ state: ProgressState; count: number } | null>(null);

  const doExport = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(buildExport(state), null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = exportFilename();
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMsg({ ok: true, text: 'Backup saved to your downloads.' });
  };

  const onFile = async (file: File) => {
    const result = parseImport(await file.text(), KNOWN_IDS);
    setPending(result.ok ? { state: result.state, count: result.knownCount } : null);
    setMsg(result.ok ? null : { ok: false, text: result.error });
  };

  return (
    <Win title="Your data">
      <p className="text-ink-2">
        Progress lives only in this browser. Clearing its data or changing device loses it, so save a backup now and then.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button type="button" className="btn" onClick={doExport}>
          Save backup
        </button>
        <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
          Load backup
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        aria-label="Backup file"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void onFile(f);
          e.target.value = '';
        }}
      />
      {pending && (
        <Confirm
          text={`This backup has ${pending.count} finished ${pending.count === 1 ? 'entry' : 'entries'}. Loading it replaces everything here.`}
          yes="Replace"
          no="Cancel"
          onNo={() => setPending(null)}
          onYes={() => {
            progressStore.replace(pending.state);
            setPending(null);
            setMsg({ ok: true, text: 'Backup loaded.' });
          }}
        />
      )}
      {confirmReset ? (
        <Confirm
          text="This clears every tick, level and setting. Only a backup can bring them back."
          yes="Erase it all"
          no="Keep it"
          onNo={() => setConfirmReset(false)}
          onYes={() => {
            progressStore.reset();
            setConfirmReset(false);
            setMsg({ ok: true, text: 'Progress erased.' });
          }}
        />
      ) : (
        <button type="button" className="btn risk mt-3 w-full" onClick={() => setConfirmReset(true)}>
          Erase progress
        </button>
      )}
      {msg && (
        <p role="status" className={`mt-3 ${msg.ok ? 'text-good' : 'text-warn'}`}>
          {msg.text}
        </p>
      )}
    </Win>
  );
}

function Confirm({ text, yes, no, onYes, onNo }: { text: string; yes: string; no: string; onYes: () => void; onNo: () => void }) {
  return (
    <div role="alertdialog" aria-label={yes} className="say mt-3">
      <p>{text}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" className="btn main" onClick={onNo}>
          {no}
        </button>
        <button type="button" className="btn risk" onClick={onYes}>
          {yes}
        </button>
      </div>
    </div>
  );
}
