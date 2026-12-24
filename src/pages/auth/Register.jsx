import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Alert, Field, PasswordInput } from "@/components/common";
import { useAuth } from "@/context";
import { useSeo } from "@/hooks";
import AuthLayout from "@/layouts/AuthLayout";
import { isEmail, isMobile, passwordError } from "@/utils/validators";

function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = "Please enter your full name";
  if (!isEmail(f.email)) e.email = "Please enter a valid email";
  if (!isMobile(f.phone)) e.phone = "Enter a valid 10-digit mobile number";
  const pw = passwordError(f.password);
  if (pw) e.password = pw;
  if (f.confirm !== f.password) e.confirm = "Passwords don't match";
  if (!f.terms) e.terms = "Please accept the terms to continue";
  return e;
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "", terms: false });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: false, error: "" });
  useSeo({ title: "Create Account", noindex: true });

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const submit = async e => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setState({ busy: true, error: "" });
    try {
      await register({ name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: form.phone.replace(/\D/g, "").slice(-10), password: form.password });
      const redirect = params.get("redirect");
      navigate(`/verify-otp?email=${encodeURIComponent(form.email.trim().toLowerCase())}${redirect ? `&redirect=${encodeURIComponent(redirect)}` : ""}`);
    } catch (err) {
      setState({ busy: false, error: err.message });
    }
  };

  return (
    <AuthLayout title="Create Account" subtitle="Join GAHNA — we'll email you a code to verify your account." footer={<>Already have an account? <Link to={`/login${params.toString() ? `?${params}` : ""}`}>Login</Link></>}>
      <form onSubmit={submit} className="auth__form" noValidate>
        <Field label="Full name" htmlFor="rgName" error={errors.name}><input id="rgName" autoComplete="name" value={form.name} onChange={set("name")} /></Field>
        <Field label="Email" htmlFor="rgEmail" error={errors.email}><input id="rgEmail" type="email" autoComplete="email" value={form.email} onChange={set("email")} /></Field>
        <Field label="Mobile number" htmlFor="rgPhone" error={errors.phone}><input id="rgPhone" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" value={form.phone} onChange={set("phone")} /></Field>
        <Field label="Password" htmlFor="rgPass" error={errors.password}>
          <PasswordInput id="rgPass" autoComplete="new-password" showStrength value={form.password} onChange={set("password")} />
        </Field>
        <Field label="Confirm password" htmlFor="rgConfirm" error={errors.confirm}>
          <PasswordInput id="rgConfirm" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} />
        </Field>
        <label className="check">
          <input type="checkbox" checked={form.terms} onChange={set("terms")} />
          <span>I agree to the <Link to="/terms" target="_blank">Terms</Link> and <Link to="/privacy-policy" target="_blank">Privacy Policy</Link></span>
        </label>
        {errors.terms && <small className="field__error">{errors.terms}</small>}
        <Alert tone="error">{state.error}</Alert>
        <button className="btn btn--dark btn--block" disabled={state.busy}>{state.busy ? "Creating account…" : "Create Account"}</button>
      </form>
    </AuthLayout>
  );
}
