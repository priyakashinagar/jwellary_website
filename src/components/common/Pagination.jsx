import { ChevronIcon } from "./Icons";

/** Page numbers with ellipses: 1 … 4 5 6 … 12 */
function pageList(page, pages) {
  const nums = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== "…") nums.push("…");
  }
  return nums;
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Pagination">
      <button onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
        <ChevronIcon dir="left" size={16} />
      </button>
      {pageList(page, pages).map((n, i) =>
        n === "…" ? (
          <span key={`gap${i}`} className="pagination__gap">…</span>
        ) : (
          <button key={n} className={n === page ? "is-active" : ""} onClick={() => onChange(n)} aria-current={n === page ? "page" : undefined}>
            {n}
          </button>
        )
      )}
      <button onClick={() => onChange(page + 1)} disabled={page >= pages} aria-label="Next page">
        <ChevronIcon size={16} />
      </button>
    </nav>
  );
}
