import { Link, useNavigate } from "react-router-dom";
import { BagIcon, HeartIcon, Price, SafeImg, Stars } from "@/components/common";
import { useShop, useUI } from "@/context";
import { stockStatus } from "@/utils/format";

/** Product tile used in grids and rails. `layout="list"` renders the wide list-view variant. */
export function ProductCard({ product: p, index = 0, layout = "grid" }) {
  const { addToCart, isWished, toggleWish } = useShop();
  const { toast } = useUI();
  const navigate = useNavigate();
  const url = `/product/${p.slug}`;
  const stock = stockStatus(p.stock);
  const tag = p.stock <= 0 ? "Sold out" : p.isNewArrival ? "New" : p.isBestSeller ? "Bestseller" : p.discountPercent >= 10 ? `${p.discountPercent}% off` : null;

  const onAdd = () => {
    // Pieces with sizes need a choice first — send the shopper to the product page
    if (p.sizes?.length) {
      toast("Please choose your size", "info");
      navigate(url);
      return;
    }
    addToCart(p);
  };

  return (
    <article className={`card card--${layout}${p.stock <= 0 ? " is-soldout" : ""}`} style={{ animationDelay: `${Math.min(index, 8) * 0.05}s` }}>
      <div className="card__media">
        {tag && <span className="card__tag">{tag}</span>}
        <button
          className={`card__wish${isWished(p) ? " is-on" : ""}`}
          aria-label={`${isWished(p) ? "Remove" : "Add"} ${p.name} ${isWished(p) ? "from" : "to"} wishlist`}
          onClick={() => toggleWish(p)}
        >
          <HeartIcon />
        </button>
        <Link to={url} tabIndex={-1} aria-hidden="true">
          <SafeImg src={p.images?.[0]?.url} w={600} alt={p.name} />
          {p.images?.[1] && <SafeImg src={p.images[1].url} w={600} alt="" className="card__alt" />}
        </Link>
      </div>
      <div className="card__body">
        <div className="card__metal">
          {[p.purity, p.category?.name].filter(Boolean).join(" · ")}
        </div>
        <h3 className="card__name">
          <Link to={url}>{p.name}</Link>
        </h3>
        {layout === "list" && p.shortDescription && <p className="card__desc">{p.shortDescription}</p>}
        {p.reviewCount > 0 && <Stars value={p.rating} count={p.reviewCount} size={12} />}
        <div className="card__foot">
          <Price product={p} />
          <button className="add-btn" onClick={onAdd} disabled={p.stock <= 0} aria-label={`Add ${p.name} to bag`} title={p.stock <= 0 ? stock.label : "Add to bag"}>
            <BagIcon />
          </button>
        </div>
        {layout === "list" && <span className={`stock stock--${stock.key}`}>{stock.label}</span>}
      </div>
    </article>
  );
}
