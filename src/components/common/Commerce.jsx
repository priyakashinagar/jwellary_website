// Small commerce building blocks: rating, price, quantity stepper, order status
import { ORDER_STATUS } from "@/utils/constants";
import { discountOf, inr } from "@/utils/format";
import { MinusIcon, PlusIcon, StarIcon } from "./Icons";

export function Stars({ value = 0, count, size = 13 }) {
  return (
    <span className="rating" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(i => (
        <StarIcon key={i} size={size} filled={i <= Math.round(value)} />
      ))}
      {count !== undefined && <small>({count})</small>}
    </span>
  );
}

export function Price({ product, price = product?.sellingPrice, regular = product?.regularPrice, size }) {
  const off = discountOf({ sellingPrice: price, regularPrice: regular });
  return (
    <span className={`price${size ? ` price--${size}` : ""}`}>
      {inr(price)}
      {off > 0 && (
        <>
          <s>{inr(regular)}</s>
          <em className="price__off">{off}% off</em>
        </>
      )}
    </span>
  );
}

export function Qty({ value, onChange, max = 9, min = 1, small }) {
  return (
    <div className={`qty${small ? " qty--sm" : ""}`}>
      <button type="button" aria-label="Decrease quantity" onClick={() => onChange(value - 1)} disabled={value <= min}>
        <MinusIcon size={14} />
      </button>
      <span aria-live="polite">{value}</span>
      <button type="button" aria-label="Increase quantity" onClick={() => onChange(value + 1)} disabled={value >= max}>
        <PlusIcon size={14} />
      </button>
    </div>
  );
}

export function StatusBadge({ status }) {
  const s = ORDER_STATUS[status] || { label: status, tone: "muted" };
  return <span className={`badge-status badge-status--${s.tone}`}>{s.label}</span>;
}
