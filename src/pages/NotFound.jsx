import { Link } from "react-router-dom";
import { Emblem } from "@/components/common";
import { useSeo } from "@/hooks";

export default function NotFound() {
  useSeo({ title: "Page not found", noindex: true });
  return (
    <section className="not-found velvet">
      <Emblem className="not-found__emblem" />
      <span className="eyebrow">Error 404</span>
      <h1>This page has wandered off</h1>
      <p>The page you’re looking for doesn’t exist or has moved.</p>
      <div className="btn-row center">
        <Link to="/" className="btn btn--gold">Back to Home</Link>
        <Link to="/shop" className="btn btn--ghost">Browse Jewellery</Link>
      </div>
    </section>
  );
}
