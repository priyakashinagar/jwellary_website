import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Alert, Field, PasswordInput } from "@/components/common";
import { useAuth } from "@/context";
import { useSeo } from "@/hooks";
import AuthLayout from "@/layouts/AuthLayout";
import { passwordError } from "@/utils/validators";

export default function ResetPassword() {
  const { token } = useParams();
  const { resetPassword } = useAuth();
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [state, setState] = useState({ busy: false, error: "", done: false });
  useSeo({ title: "Reset Password", noindex: true });

  const submit = async e => {
    e.preventDefault();
    const pwErr = passwordError(form.password);
    if (pwErr) return setState({ busy: false, error: pwErr, done: false });
    if (form.password !== form.confirm) return setState({ busy: false, error: "Passwords don't match", done: false });
    setState({ busy: true, error: "", done: false });
    try {
      await resetPassword(token, form.password);
      setState({ busy: false, error: "", done: true });
    } catch (err) {
      setState({ busy: false, error: err.message, done: false });
    }
  };

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a strong password you haven't used before.">
      {state.done ? (
        <>
          <Alert tone="success">Your password has been updated.</Alert>
          <Link to="/login" className="btn btn--dark btn--block">Login</Link>
        </>
      ) : (
        <form onSubmit={submit} className="auth__form" noValidate>
          <Field label="New password" htmlFor="rpPass"><PasswordInput id="rpPass" autoComplete="new-password" showStrength value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} /></Field>
          <Field label="Confirm new password" htmlFor="rpConfirm"><PasswordInput id="rpConfirm" autoComplete="new-password" value={form.confirm} onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))} /></Field>
          <Alert tone="error">{state.error}</Alert>
          <button className="btn btn--dark btn--block" disabled={state.busy}>{state.busy ? "Saving…" : "Update Password"}</button>
        </form>
      )}
    </AuthLayout>
  );
}
