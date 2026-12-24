import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AddressText, OrderTimeline } from "@/components/account";
import { Alert, ErrorState, Field, Modal, SafeImg, Spinner, StatusBadge } from "@/components/common";
import { useSettings, useUI } from "@/context";
import { useAsync, useSeo } from "@/hooks";
import { orderService } from "@/services";
import { CANCELLABLE, PAYMENT_STATUS } from "@/utils/constants";
import { formatDate, formatDateTime, inr } from "@/utils/format";

const CANCEL_REASONS = ["Ordered by mistake", "Found a better price", "Delivery is taking too long", "Want to change size or item", "Other"];
const RETURN_REASONS = ["Size doesn't fit", "Product damaged or defective", "Different from the description", "Received the wrong item", "Changed my mind", "Other"];

function CancelForm({ order, onDone }) {
  const [reason, setReason] = useState(CANCEL_REASONS[0]);
  const [state, setState] = useState({ busy: false, error: "" });
  const submit = async e => {
    e.preventDefault();
    setState({ busy: true, error: "" });
    try { onDone(await orderService.cancel(order._id, reason)); } catch (err) { setState({ busy: false, error: err.message }); }
  };
  return (
    <form onSubmit={submit}>
      <p>Are you sure you want to cancel order <b>#{order.orderNumber}</b>?{order.paymentStatus === "paid" && " Your refund will be processed to the original payment method within 5–7 working days."}</p>
      <Field label="Reason"><select value={reason} onChange={e => setReason(e.target.value)}>{CANCEL_REASONS.map(r => <option key={r}>{r}</option>)}</select></Field>
      <Alert tone="error">{state.error}</Alert>
      <button className="btn btn--dark" disabled={state.busy}>{state.busy ? "Cancelling…" : "Cancel Order"}</button>
    </form>
  );
}

function ReturnForm({ order, onDone }) {
  const [items, setItems] = useState(() => order.items.map(it => ({ itemId: it._id, name: it.name, qty: 0, max: it.qty })));
  const [reason, setReason] = useState(RETURN_REASONS[0]);
  const [comment, setComment] = useState("");
  const [state, setState] = useState({ busy: false, error: "" });
  const chosen = items.filter(i => i.qty > 0);

  const submit = async e => {
    e.preventDefault();
    if (!chosen.length) return setState({ busy: false, error: "Select at least one item to return" });
    setState({ busy: true, error: "" });
    try {
      onDone(await orderService.requestReturn(order._id, { items: chosen.map(({ itemId, qty }) => ({ itemId, qty })), reason, comment }));
    } catch (err) { setState({ busy: false, error: err.message }); }
  };

  return (
    <form onSubmit={submit}>
      <p className="muted">Select the items and quantity you’d like to return.</p>
      {items.map((it, i) => (
        <div key={it.itemId} className="return-item">
          <span>{it.name}</span>
          <select value={it.qty} onChange={e => setItems(list => list.map((x, k) => (k === i ? { ...x, qty: Number(e.target.value) } : x)))} aria-label={`Quantity of ${it.name} to return`}>
            {Array.from({ length: it.max + 1 }, (_, n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      ))}
      <Field label="Reason"><select value={reason} onChange={e => setReason(e.target.value)}>{RETURN_REASONS.map(r => <option key={r}>{r}</option>)}</select></Field>
      <Field label="Comments (optional)"><textarea rows={3} maxLength={500} value={comment} onChange={e => setComment(e.target.value)} /></Field>
      <Alert tone="error">{state.error}</Alert>
      <button className="btn btn--dark" disabled={state.busy}>{state.busy ? "Submitting…" : "Request Return"}</button>
    </form>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  const { settings } = useSettings();
  const { toast } = useUI();
  const { data: order, loading, error, reload, setData } = useAsync(() => orderService.get(id), [id]);
  const [modal, setModal] = useState(null); // "cancel" | "return"
  useSeo({ title: order ? `Order #${order.orderNumber}` : "Order", noindex: true });

  if (loading) return <Spinner />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  const deliveredAt = order.statusHistory?.findLast?.(h => h.status === "delivered")?.at;
  const returnWindow = settings.returnWindowDays || 15;
  const canReturn = order.status === "delivered" && deliveredAt && Date.now() - new Date(deliveredAt) < returnWindow * 864e5;
  const done = (updated, msg) => { setData(updated); setModal(null); toast(msg, "success"); };

  return (
    <>
      <div className="account__head">
        <div>
          <Link to="/account/orders" className="link-arrow">← All orders</Link>
          <h2 className="account__title">Order #{order.orderNumber}</h2>
          <p className="muted">Placed on {formatDateTime(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="order-actions">
        {CANCELLABLE.includes(order.status) && <button className="btn btn--outline btn--sm" onClick={() => setModal("cancel")}>Cancel Order</button>}
        {canReturn && <button className="btn btn--outline btn--sm" onClick={() => setModal("return")}>Return Items</button>}
        {["delivered", "shipped", "out_for_delivery", "returned", "refunded"].includes(order.status) && (
          <a className="btn btn--outline btn--sm" href={orderService.invoiceUrl(order._id)} target="_blank" rel="noopener noreferrer">Download Invoice</a>
        )}
        <Link className="btn btn--outline btn--sm" to="/contact">Need help?</Link>
      </div>

      <div className="order-detail">
        <div className="panel">
          <h3>Tracking</h3>
          {order.shipping?.trackingNumber && (
            <p className="muted">{order.shipping.partner} · Tracking no. <b>{order.shipping.trackingNumber}</b>
              {order.shipping.trackingUrl && <> · <a href={order.shipping.trackingUrl} target="_blank" rel="noopener noreferrer">Track on partner site</a></>}
            </p>
          )}
          {order.estimatedDelivery && !["delivered", "cancelled"].includes(order.status) && <p>Expected delivery by <b>{formatDate(order.estimatedDelivery)}</b></p>}
          <OrderTimeline status={order.status} history={order.statusHistory} />
        </div>

        <div className="panel">
          <h3>Items</h3>
          {order.items.map(it => (
            <div key={it._id || it.sku} className="co-item">
              <SafeImg src={it.image} w={120} alt={it.name} />
              <span className="co-item__qty">{it.qty}</span>
              <div>
                <b>{it.slug ? <Link to={`/product/${it.slug}`}>{it.name}</Link> : it.name}</b>
                <small>{[it.sku, it.purity, it.size && `Size ${it.size}`, it.variant].filter(Boolean).join(" · ")}</small>
              </div>
              <span>{inr(it.price * it.qty)}</span>
            </div>
          ))}
        </div>

        <div className="panel">
          <h3>Payment</h3>
          <dl className="summary-rows">
            <div><dt>Subtotal</dt><dd>{inr(order.subtotal)}</dd></div>
            {order.discount > 0 && <div className="is-saving"><dt>Coupon {order.couponCode && <code>{order.couponCode}</code>}</dt><dd>− {inr(order.discount)}</dd></div>}
            <div><dt>Shipping</dt><dd>{order.shippingCharge ? inr(order.shippingCharge) : "Free"}</dd></div>
            <div><dt>GST</dt><dd>{inr(order.tax)}</dd></div>
            <div className="summary-rows__total"><dt>Total</dt><dd>{inr(order.total)}</dd></div>
          </dl>
          <p className="muted">
            {order.paymentMethod === "cod" ? "Cash on Delivery" : "Online payment"} · {PAYMENT_STATUS[order.paymentStatus] || order.paymentStatus}
            {order.payment?.razorpayPaymentId && <> · Ref {order.payment.razorpayPaymentId}</>}
          </p>
          {order.refund && (
            <Alert tone="info">
              Refund of <b>{inr(order.refund.amount)}</b> — {order.refund.status === "processed" ? `processed on ${formatDate(order.refund.processedAt)}` : "being processed (5–7 working days)"}.
            </Alert>
          )}
          {order.returnRequest && (
            <Alert tone="info">Return request: <b>{order.returnRequest.status}</b>{order.returnRequest.adminNote && ` — ${order.returnRequest.adminNote}`}</Alert>
          )}
        </div>

        {order.shippingAddress && (
          <div className="panel">
            <h3>Delivery Address</h3>
            <AddressText address={order.shippingAddress} />
            {order.billingAddress && <><h3>Billing Address</h3><AddressText address={order.billingAddress} /></>}
          </div>
        )}
      </div>

      <Modal open={modal === "cancel"} onClose={() => setModal(null)} title="Cancel Order">
        <CancelForm order={order} onDone={u => done(u, "Your order has been cancelled")} />
      </Modal>
      <Modal open={modal === "return"} onClose={() => setModal(null)} title="Return Items">
        <ReturnForm order={order} onDone={u => done(u, "Return requested — we'll arrange a pickup shortly")} />
      </Modal>
    </>
  );
}
