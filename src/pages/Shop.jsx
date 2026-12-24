import { useMemo, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import { CloseIcon, EmptyState, ErrorState, FilterIcon, GridIcon, ListIcon, PageHero, Pagination } from "@/components/common";
import { FilterPanel, ProductCard, ProductCardSkeleton } from "@/components/product";
import { useAsync, useLockBodyScroll, useSeo } from "@/hooks";
import { catalogService } from "@/services";
import { PAGE_SIZE, SORT_OPTIONS } from "@/utils/constants";
import { inr, pluralize } from "@/utils/format";
import { storage } from "@/utils/storage";

const FILTER_KEYS = ["type", "material", "occasion", "purity", "minPrice", "maxPrice", "inStock", "discount"];

/** Chips summarising active filters, each removable. */
function ActiveFilters({ values, facets, onRemove, onClear }) {
  const label = (key, v) => {
    const pool = { type: facets?.types, material: facets?.materials, occasion: facets?.occasions, purity: facets?.purities }[key];
    return pool?.find(o => o.value === v)?.label || v;
  };
  const chips = [];
  for (const key of ["type", "material", "occasion", "purity"]) {
    for (const v of values[key]?.split(",").filter(Boolean) || []) chips.push({ key, v, text: label(key, v) });
  }
  if (values.minPrice || values.maxPrice) {
    chips.push({ key: "price", text: values.minPrice && values.maxPrice ? `${inr(values.minPrice)} – ${inr(values.maxPrice)}` : values.minPrice ? `Above ${inr(values.minPrice)}` : `Under ${inr(values.maxPrice)}` });
  }
  if (values.inStock === "1") chips.push({ key: "inStock", text: "In stock" });
  if (values.discount) chips.push({ key: "discount", text: `${values.discount}%+ off` });
  if (!chips.length) return null;

  return (
    <div className="active-filters">
      {chips.map(c => (
        <button key={`${c.key}-${c.v || ""}`} className="chip chip--light" onClick={() => onRemove(c)}>
          {c.text} <CloseIcon size={12} />
        </button>
      ))}
      <button className="link-btn" onClick={onClear}>Clear all</button>
    </div>
  );
}

export default function Shop() {
  const { slug } = useParams();
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState(() => storage.get("gahna-view", "grid"));
  const [filtersOpen, setFiltersOpen] = useState(false);
  useLockBodyScroll(filtersOpen);

  const isSearch = pathname === "/search";
  const q = params.get("q") || "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const sort = params.get("sort") || "featured";
  const values = useMemo(() => Object.fromEntries(FILTER_KEYS.map(k => [k, params.get(k) || ""])), [params]);
  const filterSig = FILTER_KEYS.map(k => values[k]).join("|");

  // Category details (title, description, subcategories)
  const cat = useAsync(signal => catalogService.category(slug, signal), [slug], { enabled: !!slug });
  const facets = useAsync(signal => catalogService.filters({ category: slug, q }, signal), [slug, q]);
  const list = useAsync(
    signal => catalogService.products({ category: slug, q, sort, page, limit: PAGE_SIZE, ...values }, signal),
    [slug, q, sort, page, filterSig]
  );

  const category = cat.data;
  const title = isSearch ? `Results for “${q}”` : category?.name || (slug ? "" : "All Jewellery");
  useSeo({
    title: isSearch ? `Search: ${q}` : category?.name || "Shop All Jewellery",
    description: category?.description || "Shop handcrafted gold, diamond and silver jewellery at GAHNA.",
    image: category?.image,
    noindex: isSearch
  });

  const update = patch => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v === "" || v == null ? next.delete(k) : next.set(k, v)));
    if (!("page" in patch)) next.delete("page");
    setParams(next, { replace: !("page" in patch) });
    if ("page" in patch) window.scrollTo({ top: document.querySelector(".shop")?.offsetTop - 90 || 0, behavior: "smooth" });
  };
  const clearAll = () => update(Object.fromEntries(FILTER_KEYS.map(k => [k, ""])));
  const removeChip = c => {
    if (c.key === "price") return update({ minPrice: "", maxPrice: "" });
    if (!c.v) return update({ [c.key]: "" });
    update({ [c.key]: values[c.key].split(",").filter(x => x !== c.v).join(",") });
  };
  const setLayout = v => { setView(v); storage.set("gahna-view", v); };

  if (cat.error?.status === 404) {
    return (
      <>
        <PageHero compact title="Collection not found" crumbs={[{ label: "Shop", to: "/shop" }, { label: "Not found" }]} />
        <EmptyState title="We couldn't find this collection" text="It may have been renamed or retired." action={<Link to="/shop" className="btn btn--dark">Browse all jewellery</Link>} />
      </>
    );
  }

  const parent = category?.parent;
  const crumbs = [
    { label: "Shop", to: "/shop" },
    parent && { label: parent.name, to: `/category/${parent.slug}` },
    (category || isSearch) && { label: isSearch ? "Search" : category.name }
  ];
  const data = list.data;
  const activeCount = FILTER_KEYS.filter(k => values[k]).length;

  return (
    <>
      <PageHero title={title || " "} eyebrow={isSearch ? "Search" : parent?.name || "The Atelier"} text={!isSearch ? category?.description : null} crumbs={crumbs}>
        {category?.children?.length > 0 && (
          <div className="subcats">
            {category.children.map(c => (
              <Link key={c._id} to={`/category/${c.slug}`} className={`chip${c.slug === slug ? " is-active" : ""}`}>
                {c.name} <small>{c.productCount}</small>
              </Link>
            ))}
          </div>
        )}
      </PageHero>

      <div className="shop">
        <FilterPanel
          facets={facets.data}
          loading={facets.loading}
          values={values}
          onChange={update}
          onClear={clearAll}
          open={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          hideTypes={category?.kind === "type"}
        />
        {filtersOpen && <div className="scrim is-open filters-scrim" onClick={() => setFiltersOpen(false)} />}

        <div className="shop__main">
          <div className="shop__toolbar">
            <button className="btn btn--outline btn--sm shop__filter-btn" onClick={() => setFiltersOpen(true)}>
              <FilterIcon size={16} /> Filters{activeCount > 0 && ` (${activeCount})`}
            </button>
            <span className="shop__count">{data ? pluralize(data.total, "piece") : " "}</span>
            <label className="sort">
              <span>Sort by</span>
              <select value={sort} onChange={e => update({ sort: e.target.value === "featured" ? "" : e.target.value })}>
                {SORT_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
            <div className="view-toggle" role="group" aria-label="Layout">
              <button className={view === "grid" ? "is-active" : ""} onClick={() => setLayout("grid")} aria-label="Grid view" aria-pressed={view === "grid"}><GridIcon size={18} /></button>
              <button className={view === "list" ? "is-active" : ""} onClick={() => setLayout("list")} aria-label="List view" aria-pressed={view === "list"}><ListIcon size={18} /></button>
            </div>
          </div>

          <ActiveFilters values={values} facets={facets.data} onRemove={removeChip} onClear={clearAll} />

          {list.error ? (
            <ErrorState error={list.error} onRetry={list.reload} />
          ) : list.loading && !data ? (
            <div className={`grid grid--shop${view === "list" ? " is-list" : ""}`}>
              {Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : !data?.items.length ? (
            <EmptyState
              title={activeCount ? "No pieces match these filters" : isSearch ? `Nothing found for “${q}”` : "This collection is coming soon"}
              text={activeCount ? "Try removing a filter or widening the price range." : "Explore our other collections in the meantime."}
              action={activeCount ? <button className="btn btn--dark" onClick={clearAll}>Clear filters</button> : <Link to="/shop" className="btn btn--dark">Browse all jewellery</Link>}
            />
          ) : (
            <div className={`grid grid--shop${view === "list" ? " is-list" : ""}${list.loading ? " is-loading" : ""}`}>
              {data.items.map((p, i) => <ProductCard key={p._id} product={p} index={i} layout={view} />)}
            </div>
          )}

          {data && <Pagination page={data.page} pages={data.pages} onChange={p => update({ page: p === 1 ? "" : p })} />}
        </div>
      </div>
    </>
  );
}
