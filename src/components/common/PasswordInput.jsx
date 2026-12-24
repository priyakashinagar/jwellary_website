import { useState } from "react";
import { passwordScore } from "@/utils/validators";

const LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"];

/** Password field with show/hide toggle and an optional strength meter. */
export function PasswordInput({ id, value, onChange, showStrength, autoComplete = "current-password", ...rest }) {
  const [visible, setVisible] = useState(false);
  const score = passwordScore(value);
  return (
    <>
      <div className="password-input">
        <input id={id} type={visible ? "text" : "password"} value={value} onChange={onChange} autoComplete={autoComplete} {...rest} />
        <button type="button" onClick={() => setVisible(v => !v)} aria-label={visible ? "Hide password" : "Show password"}>
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {showStrength && value && (
        <div className={`pw-meter pw-meter--${score}`} aria-live="polite">
          <span /><span /><span /><span />
          <small>{LABELS[score]}</small>
        </div>
      )}
    </>
  );
}
