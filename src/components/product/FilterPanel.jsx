import { useEffect, useState } from "react";
import { CloseIcon, Skeleton } from "@/components/common";
import { DISCOUNT_OPTIONS, PRICE_PRESETS } from "@/utils/constants";
import { inr } from "@/utils/format";

function CheckGroup({ title, options, selected, onToggle }) {
  if (!options?.length) return null;
  return (
    <fieldset className="filter-group">
      <legend>{title}</legend>
      {options.map(o => (
        <label key={o.value} className="check">
          <input type="checkbox" checked={selected.includes(o.value)} onChange={() => onToggle(o.value)} />
          <span>{o.label}</span>
          <small>{o.count}</small>
        </label>
      ))}
    </fieldset>
  );
}

/**
 * Sidebar filters (drawer on mobile). `values` mirrors the URL query; `onChange(patch)` updates it.
 * hideTypes: true on a type category page, where "Jewellery Type" would be redundant.
 */
export function FilterPanel({ facets, loading, values, onChange, onClear, open, onClose, hideTypes }) {
  const [price, setPrice] = useState({ min: values.minPrice || "", max: values.maxPrice || "" });
  useEffect(() => setPrice({ min: values.minPrice || "", max: values.maxPrice || "" }), [values.minPrice, values.maxPrice]);

  const toggle = key => v => {
    const cur = values[key] ? values[key].split(",") : [];
    onChange({ [key]: (cur.includes(v) ? cur.filter(x => x !== v) : [...cur, v]).join(",") });
  };
  const list = key => (values[key] ? values[key].split(",") : []);

  return (
    <aside className={`filters-panel${open ? " is-open" : ""}`} aria-label="Filters">
      <div className="filters-panel__head">
        <h3>Filters</h3>
        <button className="link-btn" onClick={onClear}>Clear all</button>
        <button className="close-x filters-panel__close" onClick={onClose} aria-label="Close filters"><CloseIcon /></button>
      </div>

      {loading && !facets ? (
        <div className="filters-panel__body">{[1, 2, 3].map(i => <Skeleton key={i} h={110} className="mb" />)}</div>
      ) : (
        <div className="filters-panel__body">
          <fieldset className="filter-group">
            <legend>Price</legend>
            {PRICE_PRESETS.map(p => {
              const active = String(values.minPrice || "") === String(p.min) && String(values.maxPrice || "") === String(p.max);
              return (
                <label key={p.label} className="check">
                  <input type="radio" name="pricePreset" checked={active} onChange={() => onChange({ minPrice: p.min, maxPrice: p.max })} />
                  <span>{p.label}</span>
                </label>
              );
            })}
            <form className="price-range" onSubmit={e => { e.preventDefault(); onChange({ minPrice: price.min, maxPrice: price.max }); }}>
              <input type="number" min="0" placeholder={facets?.price.max ? inr(facets.price.min) : "Min"} value={price.min} onChange={e => setPrice(s => ({ ...s, min: e.target.value }))} aria-label="Minimum price" />
              <span>–</span>
              <input type="number" min="0" placeholder={facets?.price.max ? inr(facets.price.max) : "Max"} value={price.max} onChange={e => setPrice(s => ({ ...s, max: e.target.value }))} aria-label="Maximum price" />
              <button type="submit">Go</button>
            </form>
          </fieldset>

          {!hideTypes && <CheckGroup title="Jewellery Type" options={facets?.types} selected={list("type")} onToggle={toggle("type")} />}
          <CheckGroup title="Material" options={facets?.materials} selected={list("material")} onToggle={toggle("material")} />
          <CheckGroup title="Occasion" options={facets?.occasions} selected={list("occasion")} onToggle={toggle("occasion")} />
          <CheckGroup title="Metal Purity" options={facets?.purities} selected={list("purity")} onToggle={toggle("purity")} />

          <fieldset className="filter-group">
            <legend>Availability</legend>
            <label className="check">
              <input type="checkbox" checked={values.inStock === "1"} onChange={() => onChange({ inStock: values.inStock === "1" ? "" : "1" })} />
              <span>In stock only</span>
              {facets && <small>{facets.inStockCount}</small>}
            </label>
          </fieldset>

          <fieldset className="filter-group">
            <legend>Discount</legend>
            {DISCOUNT_OPTIONS.map(d => (
              <label key={d} className="check">
                <input type="radio" name="discount" checked={values.discount === String(d)} onChange={() => onChange({ discount: String(d) })} />
                <span>{d}% off or more</span>
              </label>
            ))}
            {values.discount && <button className="link-btn" onClick={() => onChange({ discount: "" })}>Any discount</button>}
          </fieldset>
        </div>
      )}
      <div className="filters-panel__foot">
        <button className="btn btn--dark btn--block" onClick={onClose}>Show results</button>
      </div>
    </aside>
  );
}
