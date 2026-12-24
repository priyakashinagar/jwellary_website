import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AddressForm, AddressText } from "@/components/account";
import { CouponBox, OrderSummary, useCoupon } from "@/components/cart";
import { Alert, ErrorState, LockIcon, PageHero, PlusIcon, SafeImg, ShieldIcon, Spinner } from "@/components/common";
import { useAuth, useSettings, useShop } from "@/context";
import { useAsync, useSeo } from "@/hooks";
import { addressService, orderService, paymentService } from "@/services";
import { inr } from "@/utils/format";
import { computeTotals } from "@/utils/pricing";
import { loadRazorpay, openRazorpay } from "@/utils/razorpay";

const newKey = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

/**
 * One idempotency key per bag contents: retrying "Place Order" (double click, network retry)
 * sends the same key, so the backend returns the existing order instead of creating another.
 */
function useIdempotencyKey(signature) {
  return useMemo(() => {
    const stored = JSON.parse(sessionStorage.getItem("gahna-checkout-key") || "null");
    if (stored?.signature === signature) return stored.key;
    const key = newKey();
    sessionStorage.setItem("gahna-checkout-key", JSON.stringify({ signature, key }));
    return key;
  }, [signature]);
}

function Step({ n, title, children, done }) {
  return (
    <section className={`co-step${done ? " is-done" : ""}`}>
      <h2><span>{n}</span>{title}</h2>
      {children}
    </section>
  );
}

export default function Checkout() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { lines, clearCart, reloadCart, syncing } = useShop();
  const [coupon, setCoupon] = useCoupon(lines);
  const navigate = useNavigate();
  useSeo({ title: "Secure Checkout", noindex: true });

  const addresses = useAsync(() => addressService.list(), [], { initial: [] });
  const [addressId, setAddressId] = useState(null);
  const [adding, setAdding] = useState(false);
  const [billingSame, setBillingSame] = useState(true);
  const [billing, setBilling] = useState(null);
  const [payment, setPayment] = useState("online");
  const [state, setState] = useState({ busy: false, error: "" });

  const list = useMemo(() => addresses.data || [], [addresses.data]);
  useEffect(() => {
    if (!addressId && list.length) setAddressId((list.find(a => a.isDefault) || list[0])._id);
    if (!addresses.loading && !list.length) setAdding(true);
  }, [list, addressId, addresses.loading]);

  const signature = lines.map(l => `${l.id}:${l.qty}`).join(",") + (coupon?.code || "");
  const idempotencyKey = useIdempotencyKey(signature);
  const totals = computeTotals(lines, settings, coupon);
  const codAllowed = settings.codEnabled && (!settings.codMaxOrder || totals.total <= settings.codMaxOrder);
  useEffect(() => { if (!codAllowed && payment === "cod") setPayment("online"); }, [codAllowed, payment]);

  if (!syncing && !lines.length && !state.busy) return <Navigate to="/cart" replace />;

  const saveAddress = async data => {
    const saved = await addressService.create(data);
    addresses.reload();
    setAddressId(saved._id);
    setAdding(false);
  };

  const placeOrder = async () => {
    if (!addressId) return setState({ busy: false, error: "Please select a delivery address" });
    if (!billingSame && !billing) return setState({ busy: false, error: "Please save your billing address" });
    setState({ busy: true, error: "" });

    try {
      if (payment === "online" && !(await loadRazorpay())) throw new Error("Couldn't load the payment window. Please check your connection.");

      const order = await orderService.place({
        addressId,
        billingAddress: billingSame ? null : billing,
        paymentMethod: payment,
        couponCode: coupon?.code,
        idempotencyKey
      });

      if (payment === "cod") {
        await clearCart();
        sessionStorage.removeItem("gahna-checkout-key");
        return navigate(`/order/success/${order._id}`, { replace: true });
      }

      // Online payment: server creates the Razorpay order with the server-calculated amount
      const rp = await paymentService.createOrder(order._id);
      try {
        const res = await openRazorpay({ ...rp, orderNumber: order.orderNumber, customer: user, settings });
        await paymentService.verify({ orderId: order._id, ...res }); // signature verified server-side
        await clearCart();
        sessionStorage.removeItem("gahna-checkout-key");
        navigate(`/order/success/${order._id}`, { replace: true });
      } catch (payErr) {
        paymentService.failed({ orderId: order._id, reason: payErr.reason, error: payErr.error }).catch(() => {});
        await reloadCart().catch(() => {});
        navigate(`/payment/failed?order=${order._id}&reason=${encodeURIComponent(payErr.message)}`, { replace: true });
      }
    } catch (err) {
      setState({ busy: false, error: err.message });
    }
  };

  return (
    <>
      <PageHero compact title="Secure Checkout" crumbs={[{ label: "Bag", to: "/cart" }, { label: "Checkout" }]} />
      <div className="container checkout-page">
        <div className="checkout__steps">
          <Step n={1} title="Delivery Address" done={!!addressId && !adding}>
            {addresses.loading ? <Spinner /> : addresses.error ? (
              <ErrorState error={addresses.error} onRetry={addresses.reload} title="Couldn't load your addresses" />
            ) : (
              <>
                <div className="address-picker">
                  {list.map(a => (
                    <label key={a._id} className={`address-option${addressId === a._id ? " is-on" : ""}`}>
                      <input type="radio" name="address" checked={addressId === a._id} onChange={() => setAddressId(a._id)} />
                      <AddressText address={a} />
                      {a.isDefault && <span className="tag">Default</span>}
                    </label>
                  ))}
                </div>
                {adding ? (
                  <AddressForm onSubmit={saveAddress} onCancel={list.length ? () => setAdding(false) : null} submitLabel="Deliver Here" />
                ) : (
                  <button className="btn btn--outline btn--sm" onClick={() => setAdding(true)}><PlusIcon size={14} /> Add New Address</button>
                )}
              </>
            )}
          </Step>

          <Step n={2} title="Billing Address" done={billingSame || !!billing}>
            <label className="check"><input type="checkbox" checked={billingSame} onChange={e => setBillingSame(e.target.checked)} /> <span>Same as delivery address</span></label>
            {!billingSame && (billing ? (
              <div className="address-option is-on"><AddressText address={billing} /><button className="link-btn" onClick={() => setBilling(null)}>Change</button></div>
            ) : (
              <AddressForm onSubmit={async a => setBilling(a)} submitLabel="Use this billing address" showDefault={false} />
            ))}
          </Step>

          <Step n={3} title="Payment Method">
            <div className="pay-options">
              <label className={`pay-option${payment === "online" ? " is-on" : ""}`}>
                <input type="radio" name="payment" checked={payment === "online"} onChange={() => setPayment("online")} />
                <div><b>Pay Online</b><small>UPI · Debit / Credit Card · Net Banking · Wallets — secured by Razorpay</small></div>
              </label>
              <label className={`pay-option${payment === "cod" ? " is-on" : ""}${!codAllowed ? " is-disabled" : ""}`}>
                <input type="radio" name="payment" checked={payment === "cod"} disabled={!codAllowed} onChange={() => setPayment("cod")} />
                <div>
                  <b>Cash on Delivery</b>
                  <small>{codAllowed ? "Pay when your order arrives" : settings.codEnabled ? `Available on orders up to ${inr(settings.codMaxOrder)}` : "Currently unavailable"}</small>
                </div>
              </label>
            </div>
          </Step>
        </div>

        <aside className="checkout__side">
          <div className="co-items">
            {lines.map(l => (
              <div key={l.id} className="co-item">
                <SafeImg src={l.product.images?.[0]?.url} w={120} alt={l.name} />
                <span className="co-item__qty">{l.qty}</span>
                <div><b>{l.name}</b><small>{[l.size && `Size ${l.size}`, l.variant].filter(Boolean).join(" · ")}</small></div>
                <span>{inr(l.price * l.qty)}</span>
              </div>
            ))}
            <Link to="/cart" className="link-btn">Edit bag</Link>
          </div>
          <CouponBox lines={lines} coupon={coupon} onApply={setCoupon} />
          <OrderSummary totals={totals} coupon={coupon}>
            <Alert tone="error">{state.error}</Alert>
            <button className="btn btn--gold btn--block" onClick={placeOrder} disabled={state.busy || adding && !list.length}>
              {state.busy ? "Processing…" : payment === "cod" ? `Place Order · ${inr(totals.total)}` : `Pay ${inr(totals.total)}`}
            </button>
            <p className="secure-note"><LockIcon size={14} /> Final amount is confirmed by our server · <ShieldIcon size={14} /> Secure checkout</p>
          </OrderSummary>
        </aside>
      </div>
    </>
  );
}
