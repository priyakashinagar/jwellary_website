import { Link } from "react-router-dom";
import { ChevronIcon } from "./Icons";

export function Breadcrumbs({ items }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      {items.filter(Boolean).map((it, i) => (
        <span key={i}>
          <ChevronIcon size={12} />
          {it.to ? <Link to={it.to}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}
        </span>
      ))}
    </nav>
  );
}

/** Velvet banner at the top of inner pages. */
export function PageHero({ title, eyebrow, text, crumbs, children, compact }) {
  return (
    <section className={`page-hero velvet${compact ? " page-hero--compact" : ""}`}>
      <div className="page-hero__inner">
        {crumbs && <Breadcrumbs items={crumbs} />}
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {text && <p>{text}</p>}
        {children}
      </div>
    </section>
  );
}
