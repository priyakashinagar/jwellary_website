import { Link, useNavigate } from "react-router-dom";
import { BagIcon, EmptyState, PageHero, Price, Qty, SafeImg, ShieldIcon, Spinner } from "@/components/common";
import { CouponBox, OrderSummary, useCoupon } from "@/components/cart";
import { useSettings, useShop } from "@/context";
import { useSeo } from "@/hooks";
import { inr, stockStatus } from "@/utils/format";
import { computeTotals } from "@/utils/pricing";

export default function Cart() {
  const { lines, updateQty, removeLine, moveToWishlist, syncing } = useShop();
  const { settings } = useSettings();
  const [coupon, setCoupon] = useCoupon(lines);
  const navigate = useNavigate();
  useSeo({ title: "Shopping Bag", noindex: true });

  const totals = computeTotals(lines, settings, coupon);
  const unavailable = lines.filter(l => l.stock <= 0 || l.qty > l.stock);

  return (
    <>
      <PageHero compact title="Shopping Bag" crumbs={[{ label: "Shopping Bag" }]} />
      <div className="container">
        {syncing ? (
          <div className="page-loading"><Spinner /></div>
        ) : !lines.length ? (
          <EmptyState
            icon={<BagIcon size={56} />}
            title="Your bag is empty"
            text="Looks like you haven't added anything yet. Discover pieces you'll treasure forever."
            action={<Link to="/shop" className="btn btn--dark">Continue Shopping</Link>}
          />
        ) : (
          <div className="cart">
            <div className="cart__lines">
              {settings.freeShippingAbove > 0 && (
                <div className="cart__ship">
                  <div className="ship-meter"><div className="ship-meter__bar" style={{ width: `${Math.min(100, (totals.subtotal / settings.freeShippingAbove) * 100)}%` }} /></div>
                  <p>{totals.toFreeShipping ? <>Add <b>{inr(totals.toFreeShipping)}</b> more for free insured shipping</> : <>✦ You’ve unlocked <b>free insured shipping</b></>}</p>
                </div>
              )}

              {lines.map(l => {
                const st = stockStatus(l.stock);
                return (
                  <article key={l.id} className="cart-line">
                    <Link to={`/product/${l.slug}`} className="cart-line__img"><SafeImg src={l.product.images?.[0]?.url} w={300} alt={l.name} /></Link>
                    <div className="cart-line__info">
                      <h3><Link to={`/product/${l.slug}`}>{l.name}</Link></h3>
                      <p className="cart-line__meta">{[l.product.purity, l.size && `Size ${l.size}`, l.variant].filter(Boolean).join(" · ")}</p>
                      <Price price={l.price} regular={l.regularPrice} />
                      {st.key !== "in" && <span className={`stock stock--${st.key}`}>{st.label}</span>}
                      <div className="cart-line__actions">
                        <Qty value={l.qty} max={Math.max(1, Math.min(9, l.stock))} onChange={q => updateQty(l, q)} small />
                        <button className="link-btn" onClick={() => moveToWishlist(l)}>Move to wishlist</button>
                        <button className="link-btn" onClick={() => removeLine(l)}>Remove</button>
                      </div>
                    </div>
                    <div className="cart-line__total">{inr(l.price * l.qty)}</div>
                  </article>
                );
              })}
              <Link to="/shop" className="link-arrow">← Continue shopping</Link>
            </div>

            <aside className="cart__side">
              <CouponBox lines={lines} coupon={coupon} onApply={setCoupon} />
              <OrderSummary totals={totals} coupon={coupon}>
                {unavailable.length > 0 && <p className="field__error">Please remove or update unavailable items to continue.</p>}
                <button className="btn btn--gold btn--block" disabled={unavailable.length > 0} onClick={() => navigate("/checkout")}>
                  Proceed to Checkout
                </button>
                <p className="secure-note"><ShieldIcon size={16} /> 100% secure payments · Insured delivery</p>
              </OrderSummary>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
