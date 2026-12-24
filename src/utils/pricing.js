// Price breakdown shown in the cart and checkout. This is an estimate for display only —
// the backend recalculates every amount from the database when the order is placed.
export function computeTotals(lines, settings = {}, coupon = null) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const mrpTotal = lines.reduce((s, l) => s + Math.max(l.regularPrice || l.price, l.price) * l.qty, 0);
  const productDiscount = mrpTotal - subtotal;
  const couponDiscount = Math.min(coupon?.discount || 0, subtotal);
  const taxable = subtotal - couponDiscount;

  const freeAbove = settings.freeShippingAbove || 0;
  const shipping = !lines.length || (freeAbove && taxable >= freeAbove) ? 0 : settings.shippingCharge || 0;
  const taxRate = settings.taxRate ?? 3;
  const tax = Math.round((taxable * taxRate) / 100);

  return {
    count: lines.reduce((n, l) => n + l.qty, 0),
    mrpTotal, subtotal, productDiscount, couponDiscount, shipping, taxRate, tax,
    total: taxable + shipping + tax,
    toFreeShipping: freeAbove && taxable < freeAbove ? freeAbove - taxable : 0
  };
}
