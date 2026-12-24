/** Form field wrapper: label + control + error/hint. */
export function Field({ label, error, hint, children, full, htmlFor }) {
  return (
    <div className={`field${full ? " full" : ""}${error ? " has-error" : ""}`}>
      {label && <label htmlFor={htmlFor}>{label}</label>}
      {children}
      {error ? <small className="field__error">{error}</small> : hint ? <small className="field__hint">{hint}</small> : null}
    </div>
  );
}
