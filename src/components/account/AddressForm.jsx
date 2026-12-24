import { useState } from "react";
import { Alert, Field } from "@/components/common";
import { INDIAN_STATES } from "@/utils/constants";

const EMPTY = { fullName: "", phone: "", line1: "", line2: "", landmark: "", city: "", state: "", pincode: "", type: "home", isDefault: false };

function validate(a) {
  const e = {};
  if (!a.fullName.trim()) e.fullName = "Required";
  if (!/^[6-9][0-9]{9}$/.test(a.phone.replace(/\D/g, "").slice(-10))) e.phone = "Enter a valid 10-digit mobile number";
  if (!a.line1.trim()) e.line1 = "Required";
  if (!a.city.trim()) e.city = "Required";
  if (!a.state) e.state = "Select a state";
  if (!/^[1-9][0-9]{5}$/.test(a.pincode)) e.pincode = "Enter a valid 6-digit PIN code";
  return e;
}

/** Add / edit address form. `onSubmit(address)` may throw — its message is shown. */
export function AddressForm({ initial, onSubmit, onCancel, submitLabel = "Save Address", showDefault = true }) {
  const [a, setA] = useState({ ...EMPTY, ...initial });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: false, error: "" });
  const set = k => e => setA(s => ({ ...s, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const submit = async e => {
    e.preventDefault();
    const errs = validate(a);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setState({ busy: true, error: "" });
    try {
      await onSubmit({ ...a, phone: a.phone.replace(/\D/g, "").slice(-10) });
      setState({ busy: false, error: "" });
    } catch (err) {
      setState({ busy: false, error: err.message });
    }
  };

  const input = (k, props = {}) => <input id={`ad-${k}`} value={a[k]} onChange={set(k)} {...props} />;

  return (
    <form className="address-form" onSubmit={submit} noValidate>
      <div className="form-grid">
        <Field label="Full name" htmlFor="ad-fullName" error={errors.fullName}>{input("fullName", { autoComplete: "name" })}</Field>
        <Field label="Mobile number" htmlFor="ad-phone" error={errors.phone}>{input("phone", { inputMode: "tel", autoComplete: "tel", placeholder: "10-digit mobile" })}</Field>
        <Field full label="House / flat, street" htmlFor="ad-line1" error={errors.line1}>{input("line1", { autoComplete: "address-line1" })}</Field>
        <Field full label="Area, colony (optional)" htmlFor="ad-line2">{input("line2", { autoComplete: "address-line2" })}</Field>
        <Field label="Landmark (optional)" htmlFor="ad-landmark">{input("landmark")}</Field>
        <Field label="PIN code" htmlFor="ad-pincode" error={errors.pincode}>{input("pincode", { inputMode: "numeric", maxLength: 6, autoComplete: "postal-code" })}</Field>
        <Field label="City" htmlFor="ad-city" error={errors.city}>{input("city", { autoComplete: "address-level2" })}</Field>
        <Field label="State" htmlFor="ad-state" error={errors.state}>
          <select id="ad-state" value={a.state} onChange={set("state")} autoComplete="address-level1">
            <option value="">Select state</option>
            {INDIAN_STATES.map(s => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field full label="Address type">
          <div className="seg">
            {["home", "work", "other"].map(t => (
              <label key={t} className={a.type === t ? "is-on" : ""}>
                <input type="radio" name="adType" value={t} checked={a.type === t} onChange={set("type")} />
                {t[0].toUpperCase() + t.slice(1)}
              </label>
            ))}
          </div>
        </Field>
        {showDefault && (
          <label className="check full"><input type="checkbox" checked={a.isDefault} onChange={set("isDefault")} /> <span>Make this my default address</span></label>
        )}
      </div>
      <Alert tone="error">{state.error}</Alert>
      <div className="btn-row">
        <button className="btn btn--dark" disabled={state.busy}>{state.busy ? "Saving…" : submitLabel}</button>
        {onCancel && <button type="button" className="btn btn--outline" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

export function AddressText({ address: a }) {
  return (
    <address className="address-text">
      <b>{a.fullName}</b>
      {a.line1}{a.line2 && `, ${a.line2}`}{a.landmark && `, near ${a.landmark}`}<br />
      {a.city}, {a.state} – {a.pincode}<br />
      Mobile: {a.phone}
    </address>
  );
}
