import { Link, useParams } from "react-router-dom";
import { AddressText } from "@/components/account";
import { Emblem, ErrorState, SafeImg, Spinner } from "@/components/common";
import { useAsync, useSeo } from "@/hooks";
import { orderService } from "@/services";
import { formatDate, inr } from "@/utils/format";

export default function OrderSuccess() {
  const { id } = useParams();
  const { data: order, loading, error, reload } = useAsync(() => orderService.get(id), [id]);
  useSeo({ title: "Order Confirmed", noindex: true });

  if (loading) return <div className="page-loading"><Spinner /></div>;
  if (error) return <div className="container"><ErrorState error={error} onRetry={reload} /></div>;

  return (
    <div className="container narrow">
      <div className="success-hero">
        <Emblem className="success-hero__emblem" />
        <span className="eyebrow">Order Confirmed</span>
        <h1>Thank you, {order.customer?.name?.split(" ")[0] || order.shippingAddress?.fullName?.split(" ")[0]}</h1>
        <p>
          Your order <b>#{order.orderNumber}</b> has been placed{order.paymentMethod === "cod" ? " — pay on delivery" : " and paid successfully"}.
          {order.estimatedDelivery && <> Expected delivery by <b>{formatDate(order.estimatedDelivery)}</b>.</>}
          {" "}A confirmation has been sent to your email.
        </p>
      </div>

      <div className="success-grid">
        <div className="panel">
          <h3>Items</h3>
          {order.items.map(it => (
            <div key={`${it.product}-${it.size || ""}`} className="co-item">
              <SafeImg src={it.image || it.photo} w={120} alt={it.name} />
              <span className="co-item__qty">{it.qty}</span>
              <div><b>{it.name}</b><small>{[it.sku, it.size && `Size ${it.size}`].filter(Boolean).join(" · ")}</small></div>
              <span>{inr(it.price * it.qty)}</span>
            </div>
          ))}
          <dl className="summary-rows">
            <div className="summary-rows__total"><dt>Total paid{order.paymentMethod === "cod" ? " on delivery" : ""}</dt><dd>{inr(order.total)}</dd></div>
          </dl>
        </div>
        {order.shippingAddress && (
          <div className="panel">
            <h3>Delivering to</h3>
            <AddressText address={order.shippingAddress} />
          </div>
        )}
      </div>

      <div className="btn-row center">
        <Link to={`/account/orders/${order._id}`} className="btn btn--dark">View Order</Link>
        <Link to="/shop" className="btn btn--outline">Continue Shopping</Link>
      </div>
    </div>
  );
}
