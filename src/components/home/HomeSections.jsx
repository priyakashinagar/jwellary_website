import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  DiamondIcon, Emblem, ExchangeIcon, Reveal, SafeImg, ShieldIcon, Skeleton, Stars, TruckIcon
} from "@/components/common";
import { useSettings, useUI } from "@/context";
import { useAsync } from "@/hooks";
import { contentService } from "@/services";

function SectionHead({ eyebrow, title, text }) {
  return (
    <Reveal className="section__head">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </Reveal>
  );
}

export function Promises() {
  const { settings } = useSettings();
  const items = [
    [ShieldIcon, "BIS Hallmarked", "Purity you can trust"],
    [DiamondIcon, "IGI Certified", "Conflict-free diamonds"],
    [ExchangeIcon, "Lifetime Exchange", "On every creation"],
    [TruckIcon, "Insured Delivery", settings.freeShippingAbove ? `Free above ₹${settings.freeShippingAbove.toLocaleString("en-IN")}` : "Across India"]
  ];
  return (
    <section className="promises">
      {items.map(([Icon, title, text]) => (
        <div className="promise" key={title}>
          <Icon className="promise__icon" size={26} />
          <div><b>{title}</b><small>{text}</small></div>
        </div>
      ))}
    </section>
  );
}

/** Arch tiles linking to categories (types or occasions). */
export function CategoryTiles({ title, eyebrow, text, categories, loading, variant = "type" }) {
  if (!loading && !categories.length) return null;
  return (
    <section className={`section${variant === "occasion" ? " section--tint" : ""}`}>
      <SectionHead eyebrow={eyebrow} title={title} text={text} />
      <div className={`collections collections--${variant}`}>
        {loading
          ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} h="auto" className="collection collection--skeleton" r={180} />)
          : categories.map((c, i) => (
            <Reveal key={c._id} delay={(i % 5) * 0.08}>
              <Link to={`/category/${c.slug}`} className="collection">
                <SafeImg src={c.image} w={600} alt={c.name} />
                <div className="collection__label">
                  <h3>{c.name}</h3>
                  <span>{c.productCount ? `${c.productCount} Pieces · Discover` : "Coming soon"}</span>
                </div>
              </Link>
            </Reveal>
          ))}
      </div>
    </section>
  );
}

/** Large split feature for each "collection" banner (Bridal, Festive…), alternating sides. */
export function CollectionFeatures() {
  const { data: banners } = useAsync(() => contentService.banners("collection"), [], { initial: [] });
  return banners.map((b, i) => (
    <section key={b._id} className={`feature${i % 2 ? " feature--flip" : ""}`}>
      <Reveal className="feature__media">
        <div className="feature__frame">
          <picture>
            {b.mobileImage && <source media="(max-width: 700px)" srcSet={b.mobileImage} />}
            <SafeImg src={b.desktopImage} w={1100} alt={b.heading} />
          </picture>
        </div>
        <div className="feature__badge"><Emblem /><span>{b.eyebrow?.split(" ")[0] || "GAHNA"}</span></div>
      </Reveal>
      <Reveal className="feature__copy">
        {b.eyebrow && <span className="eyebrow">{b.eyebrow}</span>}
        <h2>{b.heading} <em>{b.headingAccent}</em></h2>
        {b.description && <p>{b.description}</p>}
        <div className="btn-row">
          {b.buttonText && <Link className="btn btn--gold" to={b.buttonLink || "/shop"}>{b.buttonText}</Link>}
          <Link className="btn btn--outline" to="/contact">Book Appointment</Link>
        </div>
      </Reveal>
    </section>
  ));
}

export function OfferBanner() {
  const { data: offers } = useAsync(() => contentService.banners("offer"), [], { initial: [] });
  const o = offers[0];
  if (!o) return null;
  return (
    <section className="offer velvet">
      <SafeImg src={o.desktopImage} w={900} alt="" className="offer__img" />
      <Reveal className="offer__copy">
        {o.eyebrow && <span className="eyebrow">{o.eyebrow}</span>}
        <h2>{o.heading} <em>{o.headingAccent}</em></h2>
        {o.description && <p>{o.description}</p>}
        {o.buttonText && <Link className="btn btn--gold" to={o.buttonLink || "/shop"}>{o.buttonText}</Link>}
      </Reveal>
    </section>
  );
}

function CountUp({ value, suffix = "", run }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf;
    const start = performance.now();
    const step = now => {
      const t = Math.min(1, (now - start) / 1800);
      setN(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run, value]);
  return <b>{n.toLocaleString("en-IN")}{n === value ? suffix : ""}</b>;
}

export function BrandStory() {
  const { settings } = useSettings();
  const s = settings.brandStory;
  if (!s) return null;
  return (
    <section className="story velvet">
      <div className="story__inner">
        <Reveal className="story__copy">
          <span className="eyebrow">{s.eyebrow}</span>
          <h2>{s.title}</h2>
          <p>{s.text}</p>
          <Link to="/about" className="btn btn--ghost">Read Our Story</Link>
        </Reveal>
        <div className="stats">
          {s.stats?.map(st => (
            <Reveal key={st.label} className="stat">
              {inView => <><CountUp value={st.value} suffix={st.suffix} run={inView} /><span>{st.label}</span></>}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ReviewsSlider({ title }) {
  const { data: reviews, loading } = useAsync(() => contentService.featuredReviews(), [], { initial: [] });
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reviews.length < 2) return;
    const t = setTimeout(() => setIndex(i => (i + 1) % reviews.length), 5500);
    return () => clearTimeout(t);
  }, [index, reviews.length]);

  if (!loading && !reviews.length) return null;
  return (
    <section className="section">
      <SectionHead eyebrow="Love Notes" title={title || "From our Patrons"} />
      <Reveal className="testimonials">
        <div className="testimonials__track">
          {reviews.map((r, i) => (
            <div key={r._id} className={`testi${i === index ? " is-active" : ""}`} aria-hidden={i !== index}>
              <Stars value={r.rating} size={15} />
              <blockquote>{r.comment}</blockquote>
              <cite>
                {r.name}{r.city && ` — ${r.city}`}
                {r.product && <> · <Link to={`/product/${r.product.slug}`} tabIndex={i === index ? 0 : -1}>{r.product.name}</Link></>}
              </cite>
            </div>
          ))}
        </div>
        <div className="testimonials__dots">
          {reviews.map((r, i) => (
            <button key={r._id} className={i === index ? "is-active" : ""} aria-label={`Review ${i + 1}`} onClick={() => setIndex(i)} />
          ))}
        </div>
      </Reveal>
    </section>
  );
}

export function InstagramGallery({ title }) {
  const { settings } = useSettings();
  const ig = settings.instagram;
  if (!ig?.images?.length) return null;
  const link = settings.social?.instagram || `https://instagram.com/${ig.handle}`;
  return (
    <section className="gallery-wrap">
      <SectionHead eyebrow={`@${ig.handle}`} title={title || "Worn by You"} />
      <div className="gallery">
        {ig.images.map(src => (
          <a key={src} href={link} target="_blank" rel="noopener noreferrer" aria-label={`View @${ig.handle} on Instagram`}>
            <SafeImg src={src} w={500} alt="GAHNA jewellery worn by a customer" />
          </a>
        ))}
      </div>
    </section>
  );
}

export function Newsletter() {
  const { toast } = useUI();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    try {
      await contentService.subscribe(email);
      setEmail("");
      toast("Welcome to the Inner Circle ✦", "success");
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="contact velvet">
      <Reveal className="contact__inner">
        <Emblem className="contact__emblem" />
        <h2>Join the Inner Circle</h2>
        <p>Be the first to see new collections, private previews and festive offers.</p>
        <form className="newsletter" onSubmit={submit}>
          <input type="email" required placeholder="Your email address" aria-label="Email address" value={email} onChange={e => setEmail(e.target.value)} />
          <button className="btn btn--gold" type="submit" disabled={busy}>{busy ? "Joining…" : "Subscribe"}</button>
        </form>
      </Reveal>
    </section>
  );
}
