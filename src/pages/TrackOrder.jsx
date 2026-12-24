import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { OrderTimeline } from "@/components/account";
import { Alert, Field, PageHero, StatusBadge } from "@/components/common";
import { useSeo } from "@/hooks";
import { orderService } from "@/services";
import { formatDate } from "@/utils/format";

export default function TrackOrder() {
  const [params] = useSearchParams();
  const [form, setForm] = useState({ orderNumber: params.get("order") || "", contact: "" });
  const [state, setState] = useState({ busy: false, error: "", order: null });
  useSeo({ title: "Track Your Order", description: "Track your GAHNA order with your order number and registered email or phone." });

  const submit = async e => {
    e.preventDefault();
    setState({ busy: true, error: "", order: null });
    try {
      const order = await orderService.track(form.orderNumber.trim().toUpperCase(), form.contact.trim());
      setState({ busy: false, error: "", order });
    } catch (err) {
      setState({ busy: false, error: err.message, order: null });
    }
  };

  const o = state.order;
  return (
    <>
      <PageHero compact title="Track Your Order" text="Enter your order number and the email or mobile number used while ordering." crumbs={[{ label: "Track Order" }]} />
      <div className="container narrow">
        <form className="panel track-form" onSubmit={submit}>
          <div className="form-grid">
            <Field label="Order number" htmlFor="tOrder">
              <input id="tOrder" required placeholder="e.g. GHN…" value={form.orderNumber} onChange={e => setForm(f => ({ ...f, orderNumber: e.target.value }))} />
            </Field>
            <Field label="Email or mobile" htmlFor="tContact">
              <input id="tContact" required value={form.contact} onChange={e => setForm(f => ({ ...f, contact: e.target.value }))} />
            </Field>
          </div>
          <Alert tone="error">{state.error}</Alert>
          <button className="btn btn--dark" disabled={state.busy}>{state.busy ? "Tracking…" : "Track Order"}</button>
        </form>

        {o && (
          <div className="panel">
            <div className="row-between">
              <h3>Order #{o.orderNumber}</h3>
              <StatusBadge status={o.status} />
            </div>
            <p className="muted">
              Placed on {formatDate(o.createdAt)}
              {o.shipping?.trackingNumber && <> · {o.shipping.partner}: <b>{o.shipping.trackingNumber}</b></>}
              {o.estimatedDelivery && <> · Expected by <b>{formatDate(o.estimatedDelivery)}</b></>}
            </p>
            <OrderTimeline status={o.status} history={o.statusHistory} />
            <p className="muted">Have an account? <Link to="/account/orders">See all your orders</Link>.</p>
          </div>
        )}
      </div>
    </>
  );
}
