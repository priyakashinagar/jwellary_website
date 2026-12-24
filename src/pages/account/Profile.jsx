import { useState } from "react";
import { Alert, EditIcon, Field } from "@/components/common";
import { useAuth, useUI } from "@/context";
import { useSeo } from "@/hooks";
import { formatDate } from "@/utils/format";
import { isMobile } from "@/utils/validators";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { toast } = useUI();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user.name || "", phone: user.phone || "" });
  const [state, setState] = useState({ busy: false, error: "" });
  useSeo({ title: "My Profile", noindex: true });

  const submit = async e => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setState({ busy: false, error: "Please enter your full name" });
    if (form.phone && !isMobile(form.phone)) return setState({ busy: false, error: "Enter a valid 10-digit mobile number" });
    setState({ busy: true, error: "" });
    try {
      await updateProfile({ name: form.name.trim(), phone: form.phone.replace(/\D/g, "").slice(-10) });
      setState({ busy: false, error: "" });
      setEditing(false);
      toast("Profile updated", "success");
    } catch (err) {
      setState({ busy: false, error: err.message });
    }
  };

  return (
    <>
      <div className="account__head">
        <h2 className="account__title">My Profile</h2>
        {!editing && <button className="btn btn--outline btn--sm" onClick={() => setEditing(true)}><EditIcon size={14} /> Edit</button>}
      </div>

      {editing ? (
        <form className="panel" onSubmit={submit}>
          <div className="form-grid">
            <Field label="Full name" htmlFor="pfName"><input id="pfName" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></Field>
            <Field label="Mobile number" htmlFor="pfPhone"><input id="pfPhone" inputMode="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></Field>
            <Field full label="Email" hint="Contact us to change your email address."><input value={user.email} disabled /></Field>
          </div>
          <Alert tone="error">{state.error}</Alert>
          <div className="btn-row">
            <button className="btn btn--dark" disabled={state.busy}>{state.busy ? "Saving…" : "Save Changes"}</button>
            <button type="button" className="btn btn--outline" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <dl className="panel profile-list">
          <div><dt>Full name</dt><dd>{user.name}</dd></div>
          <div><dt>Email</dt><dd>{user.email} {user.isEmailVerified !== false && <span className="verified">✓ Verified</span>}</dd></div>
          <div><dt>Mobile</dt><dd>{user.phone || "—"}</dd></div>
          {user.createdAt && <div><dt>Member since</dt><dd>{formatDate(user.createdAt, { month: "long", year: "numeric" })}</dd></div>}
        </dl>
      )}
    </>
  );
}
