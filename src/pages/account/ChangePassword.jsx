import { useState } from "react";
import { Alert, Field, PasswordInput } from "@/components/common";
import { useAuth, useUI } from "@/context";
import { useSeo } from "@/hooks";
import { passwordError } from "@/utils/validators";

const EMPTY = { current: "", next: "", confirm: "" };

export default function ChangePassword() {
  const { changePassword } = useAuth();
  const { toast } = useUI();
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState({ busy: false, error: "" });
  useSeo({ title: "Change Password", noindex: true });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    const err = !form.current ? "Enter your current password" : passwordError(form.next) || (form.next !== form.confirm ? "New passwords don't match" : form.next === form.current ? "New password must be different" : "");
    if (err) return setState({ busy: false, error: err });
    setState({ busy: true, error: "" });
    try {
      await changePassword(form.current, form.next);
      setForm(EMPTY);
      setState({ busy: false, error: "" });
      toast("Password changed successfully", "success");
    } catch (er) {
      setState({ busy: false, error: er.message });
    }
  };

  return (
    <>
      <h2 className="account__title">Change Password</h2>
      <form className="panel narrow-form" onSubmit={submit} noValidate>
        <Field label="Current password" htmlFor="cpCur"><PasswordInput id="cpCur" value={form.current} onChange={set("current")} /></Field>
        <Field label="New password" htmlFor="cpNew"><PasswordInput id="cpNew" autoComplete="new-password" showStrength value={form.next} onChange={set("next")} /></Field>
        <Field label="Confirm new password" htmlFor="cpConf"><PasswordInput id="cpConf" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} /></Field>
        <Alert tone="error">{state.error}</Alert>
        <button className="btn btn--dark" disabled={state.busy}>{state.busy ? "Updating…" : "Update Password"}</button>
      </form>
    </>
  );
}
