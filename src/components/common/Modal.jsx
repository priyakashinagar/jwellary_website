import { useEffect } from "react";
import { useLockBodyScroll } from "@/hooks";
import { CloseIcon } from "./Icons";

export function Modal({ open, onClose, title, children, wide }) {
  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) return;
    const onKey = e => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div className={`modal${open ? " is-open" : ""}`} aria-hidden={!open} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal__card${wide ? " modal__card--wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <button className="close-x" onClick={onClose} aria-label="Close">
          <CloseIcon />
        </button>
        {title && <h3 className="modal__title">{title}</h3>}
        {open && children}
      </div>
    </div>
  );
}
