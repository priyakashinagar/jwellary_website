import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CloseIcon, SafeImg, SearchIcon } from "@/components/common";
import { useSettings, useUI } from "@/context";
import { useDebounce, useLockBodyScroll } from "@/hooks";
import { catalogService } from "@/services";
import { inr } from "@/utils/format";

export function SearchOverlay() {
  const { panel, closePanel } = useUI();
  const { types } = useSettings();
  const open = panel === "search";
  const [q, setQ] = useState("");
  const [hits, setHits] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounced = useDebounce(q.trim(), 220);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useLockBodyScroll(open);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = e => e.key === "Escape" && closePanel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, closePanel]);

  useEffect(() => {
    if (!debounced) { setHits([]); return; }
    const ctrl = new AbortController();
    setLoading(true);
    catalogService.search(debounced, ctrl.signal)
      .then(setHits)
      .catch(() => {})
      .finally(() => !ctrl.signal.aborted && setLoading(false));
    return () => ctrl.abort();
  }, [debounced]);

  const submit = e => {
    e.preventDefault();
    if (!q.trim()) return;
    closePanel();
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div className={`search-overlay${open ? " is-open" : ""}`} aria-hidden={!open} role="dialog" aria-label="Search">
      <button className="close-x" onClick={closePanel} aria-label="Close search"><CloseIcon /></button>
      <div className="search-overlay__box">
        <form onSubmit={submit} className="search-overlay__form">
          <SearchIcon size={26} />
          <input ref={inputRef} type="search" placeholder="Search rings, pearls, bridal…" autoComplete="off" value={q} onChange={e => setQ(e.target.value)} aria-label="Search jewellery" />
        </form>
        <div className="search-results">
          {!debounced && (
            <div className="search-suggest">
              <span>Popular</span>
              {types.slice(0, 6).map(t => <Link key={t._id} to={`/category/${t.slug}`} onClick={closePanel}>{t.name}</Link>)}
            </div>
          )}
          {debounced && !loading && !hits.length && <p className="search-hint">No pieces found for “{debounced}”.</p>}
          {hits.map(p => (
            <Link key={p._id} to={`/product/${p.slug}`} className="search-hit" onClick={closePanel}>
              <SafeImg src={p.images?.[0]?.url} w={150} alt="" />
              <div><h4>{p.name}</h4><small>{[p.purity, p.material].filter(Boolean).join(" · ")}</small></div>
              <span className="price">{inr(p.sellingPrice)}</span>
            </Link>
          ))}
          {hits.length > 0 && <button className="btn btn--ghost search-all" onClick={submit}>See all results for “{q.trim()}”</button>}
        </div>
      </div>
    </div>
  );
}
