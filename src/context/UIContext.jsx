import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

const UIContext = createContext(null);
export const useUI = () => useContext(UIContext);

export function UIProvider({ children }) {
  const [toastState, setToastState] = useState(null);       // { text, tone, key }
  const [panel, setPanel] = useState(null);                 // "search" | "cart" | "menu" | null
  const timer = useRef();

  const toast = useCallback((text, tone = "info") => {
    clearTimeout(timer.current);
    setToastState({ text, tone, key: Date.now() });
    timer.current = setTimeout(() => setToastState(null), 3000);
  }, []);

  const value = useMemo(() => ({
    toastState, toast,
    panel, openPanel: setPanel, closePanel: () => setPanel(null)
  }), [toastState, toast, panel]);

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}
