import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Accordion, Breadcrumbs, DiamondIcon, EmptyState, ErrorState, ExchangeIcon, HeartIcon, Price, Qty, ShieldIcon, Skeleton, Stars, TruckIcon
} from "@/components/common";
import { BoughtTogether, ImageGallery, PincodeCheck, ProductRail, ReviewsSection, SpecsTable } from "@/components/product";
import { useSettings, useShop } from "@/context";
import { useAsync, useSeo } from "@/hooks";
import { catalogService } from "@/services";
import { imgUrl, stockStatus } from "@/utils/format";
import { recentlyViewed } from "@/utils/recentlyViewed";

function ProductSkeleton() {
  return (
    <div className="pdp">
      <Skeleton h={560} r={6} />
      <div className="pdp__info">
        <Skeleton w="30%" h={12} /><Skeleton w="80%" h={44} /><Skeleton w="40%" h={30} /><Skeleton h={90} /><Skeleton h={52} />
      </div>
    </div>
  );
}

const productJsonLd = p => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: p.name,
  sku: p.sku,
  image: p.images?.map(i => imgUrl(i.url, 1200)),
  description: p.shortDescription || p.description,
  brand: { "@type": "Brand", name: "GAHNA" },
  material: p.purity ? `${p.purity} ${p.material}` : p.material,
  offers: {
    "@type": "Offer",
    priceCurrency: "INR",
    price: p.sellingPrice,
    availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    url: window.location.href
  },
  ...(p.reviewCount ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviewCount } } : {})
});

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { settings } = useSettings();
  const { addToCart, isWished, toggleWish } = useShop();
  const { data: p, loading, error, reload } = useAsync(signal => catalogService.product(slug, signal), [slug]);
  const recs = useAsync(() => catalogService.recommendations(slug), [slug], { initial: { related: [], boughtTogether: [] } });

  const [size, setSize] = useState(null);
  const [variant, setVariant] = useState(null);
  const [qty, setQty] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSize(null); setQty(1); setSizeError(false);
    setVariant(p?.variants?.[0]?.label || null);
    if (p) recentlyViewed.add(p.slug);
  }, [p]);

  useSeo(p ? {
    title: p.metaTitle || p.name,
    description: p.metaDescription || p.shortDescription,
    image: imgUrl(p.images?.[0]?.url, 1200),
    jsonLd: productJsonLd(p)
  } : { title: loading ? "Loading…" : "Product not found" });

  if (error?.status === 404) {
    return <EmptyState title="This piece is no longer available" text="It may have sold out or been retired from our collection." action={<Link className="btn btn--dark" to="/shop">Browse jewellery</Link>} />;
  }
  if (error) return <div className="container"><ErrorState error={error} onRetry={reload} /></div>;
  if (loading || !p) return <div className="container"><ProductSkeleton /></div>;

  const stock = stockStatus(p.stock);
  const variantInfo = p.variants?.find(v => v.label === variant);
  const price = p.sellingPrice + (variantInfo?.priceDelta || 0);
  const regular = p.regularPrice + (variantInfo?.priceDelta || 0);
  const wished = isWished(p);

  const add = async buyNow => {
    if (p.sizes?.length && !size) { setSizeError(true); document.getElementById("pdp-sizes")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    setBusy(true);
    const ok = await addToCart(p, { qty, size, variant, silent: buyNow });
    setBusy(false);
    if (ok && buyNow) navigate("/checkout");
  };

  const crumbs = [
    { label: "Shop", to: "/shop" },
    p.category && { label: p.category.name, to: `/category/${p.category.slug}` },
    p.subcategory && { label: p.subcategory.name, to: `/category/${p.subcategory.slug}` },
    { label: p.name }
  ];

  return (
    <>
      <div className="container">
        <Breadcrumbs items={crumbs} />
        <div className="pdp">
          <ImageGallery images={p.images} name={p.name} />

          <div className="pdp__info">
            <div className="pdp__meta">
              {p.category && <Link to={`/category/${(p.subcategory || p.category).slug}`}>{(p.subcategory || p.category).name}</Link>}
              <span>SKU: {p.sku}</span>
            </div>
            <h1>{p.name}</h1>
            {p.reviewCount > 0 && (
              <a href="#reviews" className="pdp__rating"><Stars value={p.rating} size={15} /> {p.rating} · {p.reviewCount} review{p.reviewCount > 1 ? "s" : ""}</a>
            )}
            <div className="pdp__price">
              <Price price={price} regular={regular} size="lg" />
              <small>Price excludes {settings.taxRate ?? 3}% GST, added at checkout</small>
            </div>
            {p.shortDescription && <p className="pdp__short">{p.shortDescription}</p>}

            <ul className="pdp__quick">
              {p.purity && <li><span>Purity</span><b>{p.purity}</b></li>}
              {p.metalWeight && <li><span>Weight</span><b>{p.metalWeight} g</b></li>}
              {p.diamond?.weight && <li><span>Diamonds</span><b>{p.diamond.weight}</b></li>}
              {p.metalColour && <li><span>Colour</span><b>{p.metalColour}</b></li>}
            </ul>

            {p.variants?.length > 0 && (
              <div className="pdp__opt">
                <span className="pdp__label">Metal: <b>{variant}</b></span>
                <div className="opt-list">
                  {p.variants.map(v => (
                    <button key={v.label} className={v.label === variant ? "is-active" : ""} onClick={() => setVariant(v.label)} disabled={v.stock === 0}>{v.label}</button>
                  ))}
                </div>
              </div>
            )}

            {p.sizes?.length > 0 && (
              <div className={`pdp__opt${sizeError ? " has-error" : ""}`} id="pdp-sizes">
                <span className="pdp__label">Size{size && <>: <b>{size}</b></>} <Link to="/jewellery-care#size-guide" className="link-arrow">Size guide</Link></span>
                <div className="opt-list">
                  {p.sizes.map(s => (
                    <button key={s} className={s === size ? "is-active" : ""} onClick={() => { setSize(s); setSizeError(false); }}>{s}</button>
                  ))}
                </div>
                {sizeError && <small className="field__error">Please select a size</small>}
              </div>
            )}

            <div className={`stock stock--${stock.key}`}>{stock.label}</div>

            <div className="pdp__actions">
              {p.stock > 0 && <Qty value={qty} onChange={setQty} max={Math.min(9, p.stock)} />}
              <button className="btn btn--dark pdp__add" onClick={() => add(false)} disabled={busy || p.stock <= 0}>
                {p.stock <= 0 ? "Out of Stock" : "Add to Bag"}
              </button>
              <button className={`pdp__wish${wished ? " is-on" : ""}`} onClick={() => toggleWish(p)} aria-label={wished ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={wished}>
                <HeartIcon />
              </button>
            </div>
            {p.stock > 0 && <button className="btn btn--gold btn--block" onClick={() => add(true)} disabled={busy}>Buy Now</button>}

            <PincodeCheck />

            <ul className="pdp__perks">
              <li><ShieldIcon size={20} /> BIS hallmarked &amp; certified</li>
              <li><DiamondIcon size={20} /> IGI certified diamonds</li>
              <li><ExchangeIcon size={20} /> Lifetime exchange</li>
              <li><TruckIcon size={20} /> {settings.returnWindowDays || 15}-day easy returns</li>
            </ul>

            <Accordion
              items={[
                { title: "Description", content: <p>{p.description}</p> },
                { title: "Specifications", content: <SpecsTable product={p} /> },
                {
                  title: "Delivery & Returns",
                  content: (
                    <p>
                      Fully insured delivery across India{settings.freeShippingAbove ? `, free on orders above ₹${settings.freeShippingAbove.toLocaleString("en-IN")}` : ""}.
                      Returns accepted within {settings.returnWindowDays || 15} days of delivery in original condition. <Link to="/return-policy">Read the policy</Link>.
                    </p>
                  )
                },
                { title: "Certification & Care", content: <p>Every piece ships with a certificate of authenticity and BIS hallmark. See our <Link to="/jewellery-care">jewellery care guide</Link>.</p> }
              ]}
            />
          </div>
        </div>

        <BoughtTogether key={`${p._id}-${recs.data.boughtTogether.length}`} product={p} items={recs.data.boughtTogether} />
        <ReviewsSection product={p} />
      </div>

      <ProductRail title="You May Also Like" eyebrow="Related" items={recs.data.related} loading={recs.loading} />

      {/* Sticky add-to-bag bar on mobile */}
      {p.stock > 0 && (
        <div className="pdp-sticky">
          <div><b>{p.name}</b><Price price={price} regular={regular} /></div>
          <button className="btn btn--dark" onClick={() => add(false)} disabled={busy}>Add to Bag</button>
        </div>
      )}
    </>
  );
}
