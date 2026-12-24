import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PlusIcon, SafeImg } from "@/components/common";
import { useShop } from "@/context";
import { inr } from "@/utils/format";

/** "Frequently bought together": current piece + suggestions with a combined price. */
export function BoughtTogether({ product, items }) {
  const { addToCart } = useShop();
  const all = useMemo(() => [product, ...items], [product, items]);
  const [picked, setPicked] = useState(() => new Set(all.map(p => p._id)));
  const [busy, setBusy] = useState(false);

  if (!items?.length) return null;

  const chosen = all.filter(p => picked.has(p._id));
  const total = chosen.reduce((s, p) => s + p.sellingPrice, 0);
  // Items needing a size must be chosen on their own page
  const needsSize = chosen.filter(p => p.sizes?.length);
  const toggle = id => setPicked(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const addAll = async () => {
    setBusy(true);
    for (const p of chosen.filter(x => !x.sizes?.length && x.stock > 0)) await addToCart(p, { silent: p !== chosen[chosen.length - 1] });
    setBusy(false);
  };

  return (
    <section className="fbt">
      <h2>Frequently Bought Together</h2>
      <div className="fbt__row">
        {all.map((p, i) => (
          <div key={p._id} className="fbt__item">
            {i > 0 && <PlusIcon className="fbt__plus" />}
            <label className={picked.has(p._id) ? "is-on" : ""}>
              <input type="checkbox" checked={picked.has(p._id)} onChange={() => toggle(p._id)} disabled={i === 0} />
              <SafeImg src={p.images?.[0]?.url} w={240} alt={p.name} />
              <span className="fbt__name">{i === 0 ? "This item: " : ""}{p.name}</span>
              <span className="fbt__price">{inr(p.sellingPrice)}</span>
            </label>
          </div>
        ))}
      </div>
      <div className="fbt__total">
        <span>Total for {chosen.length} item{chosen.length > 1 ? "s" : ""}: <b>{inr(total)}</b></span>
        <button className="btn btn--dark" onClick={addAll} disabled={busy || chosen.length === needsSize.length}>
          {busy ? "Adding…" : "Add selected to bag"}
        </button>
      </div>
      {needsSize.length > 0 && (
        <p className="fbt__note">
          Choose a size for {needsSize.map((p, i) => <span key={p._id}>{i ? ", " : ""}<Link to={`/product/${p.slug}`}>{p.name}</Link></span>)} on its page.
        </p>
      )}
    </section>
  );
}
