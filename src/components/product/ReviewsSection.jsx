import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Alert, ErrorState, Field, Skeleton, StarIcon, Stars } from "@/components/common";
import { useAuth } from "@/context";
import { useAsync } from "@/hooks";
import { reviewService } from "@/services";
import { formatDate } from "@/utils/format";

function StarInput({ value, onChange }) {
  return (
    <div className="star-input" role="radiogroup" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star`} onClick={() => onChange(n)}>
          <StarIcon size={26} filled={n <= value} />
        </button>
      ))}
    </div>
  );
}

function ReviewForm({ productId, onDone }) {
  const [rating, setRating] = useState(0);
  const [status, setStatus] = useState({ sending: false, error: "", ok: "" });

  const submit = async e => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!rating) return setStatus({ sending: false, error: "Please choose a star rating", ok: "" });
    setStatus({ sending: true, error: "", ok: "" });
    try {
      await reviewService.create({ productId, rating, title: f.get("title"), comment: f.get("comment") });
      setStatus({ sending: false, error: "", ok: "Thank you! Your review will appear once it's approved." });
      e.target.reset();
      setRating(0);
      onDone?.();
    } catch (err) {
      setStatus({ sending: false, error: err.message, ok: "" });
    }
  };

  return (
    <form className="review-form" onSubmit={submit}>
      <h4>Write a review</h4>
      <StarInput value={rating} onChange={setRating} />
      <Field label="Title" htmlFor="rvTitle"><input id="rvTitle" name="title" maxLength={80} placeholder="Sum it up in a few words" /></Field>
      <Field label="Your review" htmlFor="rvComment"><textarea id="rvComment" name="comment" rows={4} required minLength={10} maxLength={1500} /></Field>
      <Alert tone="error">{status.error}</Alert>
      <Alert tone="success">{status.ok}</Alert>
      <button className="btn btn--dark" disabled={status.sending}>{status.sending ? "Submitting…" : "Submit review"}</button>
    </form>
  );
}

/** Rating summary, distribution bars, review list and the write-a-review form. */
export function ReviewsSection({ product }) {
  const { isLoggedIn } = useAuth();
  const location = useLocation();
  const { data, loading, error, reload } = useAsync(() => reviewService.forProduct(product.slug), [product.slug]);
  const summary = data?.summary || { average: 0, count: 0, distribution: [] };

  return (
    <section className="reviews" id="reviews">
      <h2>Reviews &amp; Ratings</h2>
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : (
        <div className="reviews__layout">
          <aside className="reviews__summary">
            {loading ? <Skeleton h={80} /> : (
              <>
                <div className="reviews__avg">
                  <b>{summary.count ? summary.average.toFixed(1) : "–"}</b>
                  <Stars value={summary.average} size={16} />
                  <small>{summary.count ? `Based on ${summary.count} review${summary.count > 1 ? "s" : ""}` : "No reviews yet"}</small>
                </div>
                <ul className="reviews__bars">
                  {summary.distribution.map(d => (
                    <li key={d.star}>
                      <span>{d.star}★</span>
                      <span className="bar"><span style={{ width: summary.count ? `${(d.count / summary.count) * 100}%` : 0 }} /></span>
                      <span>{d.count}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {isLoggedIn ? (
              <ReviewForm productId={product._id} onDone={reload} />
            ) : (
              <p className="reviews__login">
                <Link to={`/login?redirect=${encodeURIComponent(location.pathname + "#reviews")}`}>Log in</Link> to write a review.
              </p>
            )}
          </aside>

          <div className="reviews__list">
            {loading && [1, 2].map(i => <Skeleton key={i} h={90} className="mb" />)}
            {!loading && !data?.items.length && <p className="muted">Be the first to review this piece.</p>}
            {data?.items.map(r => (
              <article key={r._id} className="review">
                <header>
                  <Stars value={r.rating} size={13} />
                  {r.title && <h4>{r.title}</h4>}
                </header>
                <p>{r.comment}</p>
                {r.images?.length > 0 && (
                  <div className="review__images">{r.images.map(src => <img key={src} src={src} alt="Customer photo" loading="lazy" />)}</div>
                )}
                <footer>
                  <b>{r.name}</b>{r.city && `, ${r.city}`}
                  {r.verifiedPurchase && <span className="verified">✓ Verified buyer</span>}
                  <time dateTime={r.createdAt}>{formatDate(r.createdAt)}</time>
                </footer>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
