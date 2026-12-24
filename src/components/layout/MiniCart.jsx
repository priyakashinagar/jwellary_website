import { Link } from "react-router-dom";
import { BagIcon, CloseIcon, EmptyState, Qty, SafeImg } from "@/components/common";
import { useSettings, useShop, useUI } from "@/context";
import { useLockBodyScroll } from "@/hooks";
import { inr } from "@/utils/format";
import { computeTotals } from "@/utils/pricing";

/** Slide-in bag shown after adding a product; full editing lives on /cart. */
export function MiniCart() {
  const { panel, closePanel } = useUI();
  const { lines, updateQty, removeLine } = useShop();
  const { settings } = useSettings();
  const open = panel === "cart";
  const totals = computeTotals(lines, settings);
  useLockBodyScroll(open);

  return (
    <>
      <div className={`scrim${open || panel === "menu" ? " is-open" : ""}`} onClick={closePanel} />
      <aside className={`drawer${open ? " is-open" : ""}`} aria-label="Shopping bag" aria-hidden={!open}>
        <div className="drawer__head">
          <h3>Your Bag {totals.count > 0 && <small>({totals.count})</small>}</h3>
          <button className="close-x" onClick={closePanel} aria-label="Close bag"><CloseIcon /></button>
        </div>
        <div className="drawer__body">
          {lines.length ? lines.map(l => (
            <div className="line" key={l.id}>
              <Link to={`/product/${l.slug}`} onClick={closePanel}><SafeImg src={l.product.images?.[0]?.url} w={200} alt={l.name} /></Link>
              <div>
                <h4><Link to={`/product/${l.slug}`} onClick={closePanel}>{l.name}</Link></h4>
                <small>{[l.product.purity, l.size && `Size ${l.size}`, l.variant].filter(Boolean).join(" · ")}</small>
                <Qty small value={l.qty} max={l.stock || 9} onChange={q => updateQty(l, q)} />
              </div>
              <div>
                <div className="line__price">{inr(l.price * l.qty)}</div>
                <button className="line__remove" onClick={() => removeLine(l)}>Remove</button>
              </div>
            </div>
          )) : (
            <EmptyState
              icon={<BagIcon size={48} />}
              title="Your bag is empty"
              text="Discover our signature creations and find something you'll treasure."
              action={<Link to="/shop" className="btn btn--ghost" onClick={closePanel}>Start Shopping</Link>}
            />
          )}
        </div>
        {lines.length > 0 && (
          <div className="drawer__foot">
            {settings.freeShippingAbove > 0 && (
              <>
                <div className="ship-meter"><div className="ship-meter__bar" style={{ width: `${Math.min(100, (totals.subtotal / settings.freeShippingAbove) * 100)}%` }} /></div>
                <p className="ship-note">
                  {totals.toFreeShipping ? `Add ${inr(totals.toFreeShipping)} more for free insured shipping` : "✦ You've unlocked free insured shipping"}
                </p>
              </>
            )}
            <div className="row-between"><span>Subtotal</span><b>{inr(totals.subtotal)}</b></div>
            <div className="drawer__ctas">
              <Link to="/cart" className="btn btn--ghost" onClick={closePanel}>View Bag</Link>
              <Link to="/checkout" className="btn btn--gold" onClick={closePanel}>Checkout</Link>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
