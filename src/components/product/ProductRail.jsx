import { useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronIcon, ErrorState, Reveal } from "@/components/common";
import { ProductCard } from "./ProductCard";
import { ProductCardSkeleton } from "./ProductCardSkeleton";

/** Horizontally scrolling row of products with arrow controls. Hidden when empty. */
export function ProductRail({ title, eyebrow, items, loading, error, onRetry, viewAll, dark }) {
  const track = useRef(null);
  const scroll = dir => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.85, behavior: "smooth" });

  if (!loading && !error && !items?.length) return null;

  return (
    <section className={`section rail${dark ? " section--velvet velvet" : ""}`}>
      <Reveal className="rail__head">
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h2>{title}</h2>
        </div>
        <div className="rail__actions">
          {viewAll && <Link to={viewAll} className="link-arrow">View all</Link>}
          <button className="rail__arrow" onClick={() => scroll(-1)} aria-label="Scroll left"><ChevronIcon dir="left" /></button>
          <button className="rail__arrow" onClick={() => scroll(1)} aria-label="Scroll right"><ChevronIcon /></button>
        </div>
      </Reveal>
      {error ? (
        <ErrorState error={error} onRetry={onRetry} />
      ) : (
        <div className="rail__track" ref={track}>
          {loading
            ? Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)
            : items.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
        </div>
      )}
    </section>
  );
}
