import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Alert, Field, PasswordInput } from "@/components/common";
import { useAuth, useUI } from "@/context";
import { useSeo } from "@/hooks";
import AuthLayout from "@/layouts/AuthLayout";
import { API_URL } from "@/services";
import { isEmail } from "@/utils/validators";

const GOOGLE_ENABLED = import.meta.env.VITE_GOOGLE_LOGIN === "true";

export default function Login() {
  const { login } = useAuth();
  const { toast } = useUI();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get("redirect") || "";
  const [form, setForm] = useState({ email: "", password: "" });
  const [state, setState] = useState({ busy: false, error: "" });
  useSeo({ title: "Login", noindex: true });

  const submit = async e => {
    e.preventDefault();
    if (!isEmail(form.email)) return setState({ busy: false, error: "Please enter a valid email address" });
    setState({ busy: true, error: "" });
    try {
      const user = await login(form.email.trim(), form.password);
      toast(`Welcome back, ${user.name?.split(" ")[0] || ""}`, "success");
      // GuestRoute redirects to `redirect` (or /account) once the user is set
    } catch (err) {
      if (err.data?.code === "EMAIL_NOT_VERIFIED") {
        // Unverified account: the backend has sent a fresh OTP
        const email = encodeURIComponent(form.email.trim().toLowerCase());
        navigate(`/verify-otp?email=${email}${redirect ? `&redirect=${encodeURIComponent(redirect)}` : ""}`);
        return;
      }
      setState({ busy: false, error: err.message });
    }
  };

  const qs = redirect ? `?redirect=${encodeURIComponent(redirect)}` : "";
  return (
    <AuthLayout
      title="Login"
      subtitle="Sign in to track orders, save your wishlist and check out faster."
      footer={<>New to GAHNA? <Link to={`/register${qs}`}>Create an account</Link></>}
    >
      <form onSubmit={submit} className="auth__form" noValidate>
        <Field label="Email" htmlFor="lgEmail">
          <input id="lgEmail" type="email" autoComplete="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
        </Field>
        <Field label="Password" htmlFor="lgPass">
          <PasswordInput id="lgPass" required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
        </Field>
        <Link to="/forgot-password" className="auth__forgot">Forgot password?</Link>
        <Alert tone="error">{state.error}</Alert>
        <button className="btn btn--dark btn--block" disabled={state.busy}>{state.busy ? "Signing in…" : "Login"}</button>
        {GOOGLE_ENABLED && (
          <>
            <div className="auth__or"><span>or</span></div>
            <a className="btn btn--outline btn--block" href={`${API_URL}/api/auth/google${qs}`}>Continue with Google</a>
          </>
        )}
      </form>
    </AuthLayout>
  );
}
