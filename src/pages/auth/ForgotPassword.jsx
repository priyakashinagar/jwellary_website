import { useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Field } from "@/components/common";
import { useAuth } from "@/context";
import { useSeo } from "@/hooks";
import AuthLayout from "@/layouts/AuthLayout";
import { isEmail } from "@/utils/validators";

export default function ForgotPassword() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [state, setState] = useState({ busy: false, error: "", sent: false });
  useSeo({ title: "Forgot Password", noindex: true });

  const submit = async e => {
    e.preventDefault();
    if (!isEmail(email)) return setState({ busy: false, error: "Please enter a valid email", sent: false });
    setState({ busy: true, error: "", sent: false });
    try {
      await forgotPassword(email.trim().toLowerCase());
      setState({ busy: false, error: "", sent: true });
    } catch (err) {
      setState({ busy: false, error: err.message, sent: false });
    }
  };

  return (
    <AuthLayout title="Forgot password?" subtitle="Enter your email and we'll send you a link to reset your password." footer={<>Remembered it? <Link to="/login">Back to login</Link></>}>
      {state.sent ? (
        <Alert tone="success">If an account exists for <b>{email}</b>, a reset link has been sent. Please check your inbox (and spam folder).</Alert>
      ) : (
        <form onSubmit={submit} className="auth__form" noValidate>
          <Field label="Email" htmlFor="fpEmail"><input id="fpEmail" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></Field>
          <Alert tone="error">{state.error}</Alert>
          <button className="btn btn--dark btn--block" disabled={state.busy}>{state.busy ? "Sending…" : "Send Reset Link"}</button>
        </form>
      )}
    </AuthLayout>
  );
}
