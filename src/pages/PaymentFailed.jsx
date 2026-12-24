import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Alert, CloseIcon } from "@/components/common";
import { useAuth, useSettings } from "@/context";
import { useSeo } from "@/hooks";
import { orderService, paymentService } from "@/services";
import { loadRazorpay, openRazorpay } from "@/utils/razorpay";

/** Shown when an online payment fails or is cancelled. Lets the shopper retry for the same order. */
export default function PaymentFailed() {
  const [params] = useSearchParams();
  const orderId = params.get("order");
  const reason = params.get("reason");
  const { user } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [state, setState] = useState({ busy: false, error: "" });
  useSeo({ title: "Payment Unsuccessful", noindex: true });

  const retry = async () => {
    setState({ busy: true, error: "" });
    try {
      if (!(await loadRazorpay())) throw new Error("Couldn't load the payment window.");
      const order = await orderService.get(orderId);
      const rp = await paymentService.createOrder(orderId);
      const res = await openRazorpay({ ...rp, orderNumber: order.orderNumber, customer: user, settings });
      await paymentService.verify({ orderId, ...res });
      navigate(`/order/success/${orderId}`, { replace: true });
    } catch (err) {
      setState({ busy: false, error: err.message });
    }
  };

  return (
    <div className="container narrow">
      <div className="success-hero success-hero--failed">
        <span className="success-hero__icon"><CloseIcon size={36} /></span>
        <span className="eyebrow">Payment Unsuccessful</span>
        <h1>Your payment didn’t go through</h1>
        <p>{reason || "The payment was cancelled or declined."} No money has been deducted — if it was, it will be refunded automatically within 5–7 working days.</p>
      </div>
      <Alert tone="error">{state.error}</Alert>
      <div className="btn-row center">
        {orderId && <button className="btn btn--gold" onClick={retry} disabled={state.busy}>{state.busy ? "Opening…" : "Retry Payment"}</button>}
        <Link to="/cart" className="btn btn--outline">Back to Bag</Link>
        {orderId && <Link to={`/account/orders/${orderId}`} className="btn btn--outline">View Order</Link>}
      </div>
      <p className="center muted">Need help? <Link to="/contact">Contact our concierge</Link>.</p>
    </div>
  );
}
