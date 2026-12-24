import { inr } from "@/utils/format";

/** Price breakdown used by the cart and checkout pages. */
export function OrderSummary({ totals, coupon, children, title = "Order Summary" }) {
  return (
    <div className="summary-card">
      <h3>{title}</h3>
      <dl className="summary-rows">
        <div><dt>Total MRP ({totals.count} item{totals.count === 1 ? "" : "s"})</dt><dd>{inr(totals.mrpTotal)}</dd></div>
        {totals.productDiscount > 0 && <div className="is-saving"><dt>Discount on MRP</dt><dd>− {inr(totals.productDiscount)}</dd></div>}
        {totals.couponDiscount > 0 && <div className="is-saving"><dt>Coupon {coupon?.code && <code>{coupon.code}</code>}</dt><dd>− {inr(totals.couponDiscount)}</dd></div>}
        <div><dt>Shipping</dt><dd>{totals.shipping ? inr(totals.shipping) : <span className="free">Free</span>}</dd></div>
        <div><dt>GST ({totals.taxRate}%)</dt><dd>{inr(totals.tax)}</dd></div>
        <div className="summary-rows__total"><dt>Total Amount</dt><dd>{inr(totals.total)}</dd></div>
      </dl>
      {totals.productDiscount + totals.couponDiscount > 0 && (
        <p className="summary-card__saving">You save {inr(totals.productDiscount + totals.couponDiscount)} on this order ✦</p>
      )}
      {children}
    </div>
  );
}
