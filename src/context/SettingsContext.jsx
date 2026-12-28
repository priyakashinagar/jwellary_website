import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { catalogService } from "@/services/catalogService";
import { contentService } from "@/services/contentService";

const SettingsContext = createContext(null);
export const useSettings = () => useContext(SettingsContext);

/** Retries transient failures (backend restarting, flaky network) with a short backoff. */
async function withRetry(fn, attempts = 4) {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i >= attempts || (err.status && err.status < 500 && err.status !== 404)) throw err;
      await new Promise(r => setTimeout(r, 600 * i));
    }
  }
}

// Website settings and the category tree, loaded once and shared by header, footer and pages
export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({});
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Loaded independently so one failing doesn't blank the other
    Promise.allSettled([
      withRetry(contentService.settings).then(s => setSettings(s && typeof s === "object" && !Array.isArray(s) ? s : {})),
      withRetry(() => catalogService.categories()).then(c => setCategories(Array.isArray(c) ? c : []))
    ]).then(results => {
      const failed = results.find(r => r.status === "rejected");
      if (failed) setError(failed.reason);
      setLoaded(true);
    });
  }, []);

  const value = useMemo(() => ({
    settings, categories, error, loaded,
    types: categories.filter(c => c.kind === "type"),
    materials: categories.filter(c => c.kind === "material"),
    occasions: categories.filter(c => c.kind === "occasion")
  }), [settings, categories, error, loaded]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
