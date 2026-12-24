import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { Alert } from "@/components/common";
import { useAuth, useUI } from "@/context";
import { useSeo } from "@/hooks";
import AuthLayout from "@/layouts/AuthLayout";

const LENGTH = 6;
const RESEND_AFTER = 30;

export default function VerifyOtp() {
  const { verifyOtp, resendOtp } = useAuth();
  const { toast } = useUI();
  const [params] = useSearchParams();
  const email = params.get("email") || "";
  const [digits, setDigits] = useState(Array(LENGTH).fill(""));
  const [state, setState] = useState({ busy: false, error: "", info: "" });
  const [wait, setWait] = useState(RESEND_AFTER);
  const inputs = useRef([]);
  useSeo({ title: "Verify Email", noindex: true });

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(w => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  if (!email) return <Navigate to="/register" replace />;

  const setAt = (i, v) => {
    const clean = v.replace(/\D/g, "");
    if (clean.length > 1) {
      // Pasted the whole code
      const next = clean.slice(0, LENGTH).split("");
      setDigits(Array.from({ length: LENGTH }, (_, k) => next[k] || ""));
      inputs.current[Math.min(next.length, LENGTH - 1)]?.focus();
      return;
    }
    setDigits(d => d.map((x, k) => (k === i ? clean : x)));
    if (clean && i < LENGTH - 1) inputs.current[i + 1]?.focus();
  };

  const onKey = (i, e) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
  };

  const submit = async e => {
    e?.preventDefault();
    const otp = digits.join("");
    if (otp.length !== LENGTH) return setState({ busy: false, error: `Enter the ${LENGTH}-digit code`, info: "" });
    setState({ busy: true, error: "", info: "" });
    try {
      await verifyOtp(email, otp);
      toast("Your account is verified — welcome to GAHNA!", "success");
      // GuestRoute redirects once the user is logged in
    } catch (err) {
      setState({ busy: false, error: err.message, info: "" });
    }
  };

  const resend = async () => {
    try {
      await resendOtp(email);
      setWait(RESEND_AFTER);
      setState({ busy: false, error: "", info: "A new code is on its way." });
    } catch (err) {
      setState({ busy: false, error: err.message, info: "" });
    }
  };

  return (
    <AuthLayout title="Verify your email" subtitle={<>We’ve sent a {LENGTH}-digit code to <b>{email}</b>.</>} footer={<>Wrong email? <Link to="/register">Go back</Link></>}>
      <form onSubmit={submit} className="auth__form">
        <div className="otp" role="group" aria-label="Verification code">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={el => (inputs.current[i] = el)}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              maxLength={LENGTH}
              value={d}
              aria-label={`Digit ${i + 1}`}
              onChange={e => setAt(i, e.target.value)}
              onKeyDown={e => onKey(i, e)}
              autoFocus={i === 0}
            />
          ))}
        </div>
        <Alert tone="error">{state.error}</Alert>
        <Alert tone="success">{state.info}</Alert>
        <button className="btn btn--dark btn--block" disabled={state.busy}>{state.busy ? "Verifying…" : "Verify & Continue"}</button>
        <p className="auth__resend">
          Didn’t get it?{" "}
          {wait > 0 ? <span>Resend in {wait}s</span> : <button type="button" className="link-btn" onClick={resend}>Resend code</button>}
        </p>
      </form>
    </AuthLayout>
  );
}
