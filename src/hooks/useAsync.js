import { useCallback, useEffect, useState } from "react";

/**
 * Runs an async loader and tracks { data, loading, error }. Re-runs when `deps` change.
 * The loader receives an AbortSignal so stale requests are cancelled.
 */
export function useAsync(loader, deps = [], { initial = null, enabled = true } = {}) {
  const [state, setState] = useState({ data: initial, loading: enabled, error: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setState(s => ({ ...s, loading: false }));
      return;
    }
    const ctrl = new AbortController();
    setState(s => ({ ...s, loading: true, error: null }));
    Promise.resolve(loader(ctrl.signal))
      .then(data => !ctrl.signal.aborted && setState({ data, loading: false, error: null }))
      .catch(error => {
        if (error.name !== "AbortError" && !ctrl.signal.aborted) setState(s => ({ ...s, loading: false, error }));
      });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick, enabled]);

  const reload = useCallback(() => setTick(t => t + 1), []);
  const setData = useCallback(data => setState(s => ({ ...s, data })), []);
  return { ...state, reload, setData };
}
