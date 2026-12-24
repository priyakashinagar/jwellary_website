import { useState } from "react";
import { CloseIcon, GiftIcon } from "@/components/common";
import { couponService } from "@/services";

/**
 * Applies a coupon via the backend, which checks eligibility and returns the discount.
 * `onApply(coupon | null)` — coupon is { code, discount, description }.
 */
export function CouponBox({ lines, coupon, onApply }) {
  const [code, setCode] = useState("");
  const [state, setState] = useState({ busy: false, error: "" });

  const apply = async e => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (!c) return;
    setState({ busy: true, error: "" });
    try {
      const res = await couponService.validate(c, lines.map(l => ({ productId: l.productId, qty: l.qty })));
      onApply({ code: res.code || c, discount: res.discount, description: res.description });
      setCode("");
      setState({ busy: false, error: "" });
    } catch (err) {
      setState({ busy: false, error: err.message });
    }
  };

  if (coupon) {
    return (
      <div className="coupon coupon--applied">
        <GiftIcon size={18} />
        <div><b>{coupon.code}</b> applied{coupon.description && <small>{coupon.description}</small>}</div>
        <button onClick={() => onApply(null)} aria-label="Remove coupon"><CloseIcon size={16} /></button>
      </div>
    );
  }

  return (
    <form className="coupon" onSubmit={apply}>
      <GiftIcon size={18} />
      <input value={code} onChange={e => setCode(e.target.value)} placeholder="Enter coupon code" aria-label="Coupon code" maxLength={30} />
      <button type="submit" disabled={state.busy || !code.trim()}>{state.busy ? "…" : "Apply"}</button>
      {state.error && <small className="coupon__error" role="alert">{state.error}</small>}
    </form>
  );
}
