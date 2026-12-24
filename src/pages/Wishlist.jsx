import { Link, useNavigate } from "react-router-dom";
import { EmptyState, HeartIcon, PageHero, Price, SafeImg, TrashIcon } from "@/components/common";
import { useAuth, useShop } from "@/context";
import { useSeo } from "@/hooks";
import { stockStatus } from "@/utils/format";

/** Wishlist page. `embedded` renders it inside My Account (no page hero). */
export default function Wishlist({ embedded }) {
  const { wishlist, toggleWish, moveToCart } = useShop();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  useSeo({ title: "My Wishlist", noindex: true });

  const onMove = async p => {
    if (p.sizes?.length) return navigate(`/product/${p.slug}`); // pick a size first
    await moveToCart(p);
  };

  const body = !wishlist.length ? (
    <EmptyState
      icon={<HeartIcon size={52} />}
      title="Your wishlist is empty"
      text="Tap the heart on any piece to save it for later."
      action={<Link to="/shop" className="btn btn--dark">Discover Jewellery</Link>}
    />
  ) : (
    <>
      {!isLoggedIn && !embedded && (
        <p className="notice"><Link to="/login?redirect=/wishlist">Log in</Link> to save your wishlist to your account and see it on any device.</p>
      )}
      <div className="wish-grid">
        {wishlist.map(p => {
          const st = stockStatus(p.stock);
          return (
            <article key={p._id || p.slug} className="wish-card">
              <button className="wish-card__remove" onClick={() => toggleWish(p)} aria-label={`Remove ${p.name}`}><TrashIcon size={16} /></button>
              <Link to={`/product/${p.slug}`}><SafeImg src={p.images?.[0]?.url} w={500} alt={p.name} /></Link>
              <div className="wish-card__body">
                <h3><Link to={`/product/${p.slug}`}>{p.name}</Link></h3>
                <Price product={p} />
                <button className="btn btn--outline btn--block btn--sm" disabled={p.stock <= 0} onClick={() => onMove(p)}>
                  {p.stock <= 0 ? st.label : p.sizes?.length ? "Choose size" : "Move to Bag"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );

  if (embedded) return <><h2 className="account__title">My Wishlist</h2>{body}</>;
  return (
    <>
      <PageHero compact title="My Wishlist" crumbs={[{ label: "Wishlist" }]} />
      <div className="container">{body}</div>
    </>
  );
}
