import { useRegisterSW } from 'virtual:pwa-register/react';

/** A new version is never applied without asking, so it can't reload the page mid-checklist. */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      if (reg) setInterval(() => void reg.update(), 60 * 60 * 1000);
    },
  });
  if (!needRefresh && !offlineReady) return null;
  return (
    <div role="status" className="say fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-md items-center gap-2">
      <p className="flex-1">{needRefresh ? 'A new version is ready.' : 'Ready to work offline.'}</p>
      {needRefresh && (
        <button type="button" className="btn main" onClick={() => void updateServiceWorker(true)}>
          Update
        </button>
      )}
      <button
        type="button"
        className="btn"
        onClick={() => {
          setNeedRefresh(false);
          setOfflineReady(false);
        }}
      >
        Close
      </button>
    </div>
  );
}
