import { useEffect, useState } from "react";
import { storage } from "@/utils/storage";

const KEY = "gahna-coupon";

/** Applied coupon shared between cart and checkout; cleared whenever the bag changes. */
export function useCoupon(lines) {
  const [coupon, setCoupon] = useState(() => storage.get(KEY, null));
  const signature = lines.map(l => `${l.id}:${l.qty}`).join(",");

  useEffect(() => {
    if (coupon && coupon.signature !== signature) {
      setCoupon(null);
      storage.remove(KEY);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  const apply = c => {
    const next = c ? { ...c, signature } : null;
    setCoupon(next);
    next ? storage.set(KEY, next) : storage.remove(KEY);
  };

  return [coupon, apply];
}
