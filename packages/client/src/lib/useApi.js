import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

/** Tells every open screen that records changed, so it loads again quietly. */
export const announceUpdate = () => window.dispatchEvent(new Event('merawall:updated'));

/**
 * Load a path on mount and whenever it changes. Late answers for an old path are ignored.
 * The data also refreshes quietly when the person returns to the tab or something changed elsewhere.
 */
export function useApi(path) {
  const [state, setState] = useState({ path: null, data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    api(path).then(
      (data) => live && setState({ path, data, error: null }),
      (error) => live && setState({ path, data: null, error }),
    );
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;
      // A failed quiet refresh keeps what is on screen.
      api(path).then((data) => live && setState({ path, data, error: null }), () => {});
    };
    window.addEventListener('merawall:updated', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      live = false;
      window.removeEventListener('merawall:updated', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [path, attempt]);

  const reload = useCallback(() => {
    setState({ path: null, data: null, error: null });
    setAttempt((n) => n + 1);
  }, []);
  /** Show an answer that already contains the new state, without loading again. */
  const setData = useCallback((data) => setState({ path, data, error: null }), [path]);

  const current = state.path === path;
  return { data: current ? state.data : null, error: current ? state.error : null, loading: !current, reload, setData };
}
