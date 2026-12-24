import { useEffect } from "react";

export function useLockBodyScroll(locked) {
  useEffect(() => {
    document.body.classList.toggle("no-scroll", !!locked);
    return () => document.body.classList.remove("no-scroll");
  }, [locked]);
}
