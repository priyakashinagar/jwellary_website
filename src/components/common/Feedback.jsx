// Loading, empty, error and message states
import { Emblem } from "./Emblem";
import { CloseIcon } from "./Icons";

export function Spinner({ label = "Loading…" }) {
  return (
    <div className="spinner" role="status">
      <span className="spinner__ring" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function Skeleton({ w = "100%", h = 14, r = 4, className = "" }) {
  return <span className={`skeleton ${className}`} style={{ width: w, height: h, borderRadius: r }} />;
}

export function EmptyState({ title, text, action, icon }) {
  return (
    <div className="empty-state">
      {icon || <Emblem className="empty-state__emblem" />}
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry, title = "Something went wrong" }) {
  return (
    <div className="empty-state empty-state--error" role="alert">
      <h3>{title}</h3>
      <p>{error?.message || String(error || "")}</p>
      {onRetry && (
        <button className="btn btn--outline" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function Alert({ tone = "info", children, onClose }) {
  if (!children) return null;
  return (
    <div className={`alert alert--${tone}`} role={tone === "error" ? "alert" : "status"}>
      <span>{children}</span>
      {onClose && (
        <button className="alert__close" onClick={onClose} aria-label="Dismiss">
          <CloseIcon />
        </button>
      )}
    </div>
  );
}
