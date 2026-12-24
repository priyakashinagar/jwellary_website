import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { catalogService } from "@/services/catalogService";
import { cartService, wishlistService } from "@/services/shopService";
import { storage } from "@/utils/storage";
import { useAuth } from "./AuthContext";
import { useUI } from "./UIContext";

const ShopContext = createContext(null);
export const useShop = () => useContext(ShopContext);

const CART_KEY = "gahna-cart";
const WISH_KEY = "gahna-wish";

// Small copy of a product kept with guest cart/wishlist lines (refreshed from the API on load)
const snapshot = p => ({
  _id: p._id, slug: p.slug, name: p.name, images: p.images?.slice(0, 1), sellingPrice: p.sellingPrice,
  regularPrice: p.regularPrice, stock: p.stock, material: p.material, purity: p.purity, sizes: p.sizes, variants: p.variants
});

const lineKey = (slug, size, variant) => [slug, size || "", variant || ""].join("|");

// One shape for guest and server cart lines
function toLine({ id, product, qty, size, variant }) {
  const delta = product.variants?.find(v => v.label === variant)?.priceDelta || 0;
  return {
    id, product, qty, size: size || null, variant: variant || null,
    productId: product._id || product.slug, slug: product.slug, name: product.name,
    price: product.sellingPrice + delta, regularPrice: (product.regularPrice || product.sellingPrice) + delta,
    stock: product.stock ?? 0
  };
}
const serverLines = cart => (cart?.items || []).filter(i => i.product).map(i => toLine({ ...i, id: i._id }));

export function ShopProvider({ children }) {
  const { user, ready } = useAuth();
  const { toast, openPanel } = useUI();
  const [guestCart, setGuestCart] = useState(() => storage.get(CART_KEY, []));
  const [guestWish, setGuestWish] = useState(() => storage.get(WISH_KEY, []));
  const [serverCart, setServerCart] = useState(null);
  const [serverWish, setServerWish] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const merged = useRef(null);

  useEffect(() => storage.set(CART_KEY, guestCart), [guestCart]);
  useEffect(() => storage.set(WISH_KEY, guestWish), [guestWish]);

  // Guests: refresh prices / stock of saved items, drop products that no longer exist
  useEffect(() => {
    const slugs = [...new Set([...guestCart.map(l => l.product.slug), ...guestWish.map(p => p.slug)])];
    if (!slugs.length) return;
    catalogService.byIds(slugs).then(items => {
      const fresh = Object.fromEntries(items.map(p => [p.slug, snapshot(p)]));
      setGuestCart(c => c.filter(l => fresh[l.product.slug]).map(l => ({ ...l, product: fresh[l.product.slug] })));
      setGuestWish(w => w.filter(p => fresh[p.slug]).map(p => fresh[p.slug]));
    }).catch(() => { /* keep cached copies while offline */ });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Logged in: move the guest cart / wishlist into the account, then use the server copies
  useEffect(() => {
    if (!ready) return;
    if (!user) { setServerCart(null); setServerWish(null); merged.current = null; return; }
    if (merged.current === user._id) return;
    merged.current = user._id;
    (async () => {
      setSyncing(true);
      try {
        for (const l of guestCart) await cartService.add({ productId: l.product._id || l.product.slug, qty: l.qty, size: l.size, variant: l.variant }).catch(() => {});
        for (const p of guestWish) await wishlistService.add(p._id || p.slug).catch(() => {});
        const [cart, wish] = await Promise.all([cartService.get(), wishlistService.get()]);
        setServerCart(cart); setServerWish(wish);
        setGuestCart([]); setGuestWish([]);
      } catch (err) {
        toast(err.message, "error");
      } finally {
        setSyncing(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, ready]);

  const loggedIn = !!user;
  const lines = useMemo(
    () => (loggedIn ? serverLines(serverCart) : guestCart.map(l => toLine(l))),
    [loggedIn, serverCart, guestCart]
  );
  const wishlist = useMemo(
    () => (loggedIn ? (serverWish?.items || []).map(i => i.product || i).filter(Boolean) : guestWish),
    [loggedIn, serverWish, guestWish]
  );

  const addToCart = useCallback(async (product, { qty = 1, size = null, variant = null, silent = false } = {}) => {
    if (product.sizes?.length && !size) { toast("Please select a size first", "error"); return false; }
    if (product.stock <= 0) { toast("Sorry, this piece is out of stock", "error"); return false; }
    try {
      if (loggedIn) {
        setServerCart(await cartService.add({ productId: product._id, qty, size, variant }));
      } else {
        const key = lineKey(product.slug, size, variant);
        setGuestCart(c => {
          const hit = c.find(l => l.id === key);
          const max = product.stock || 9;
          if (hit) return c.map(l => (l.id === key ? { ...l, qty: Math.min(max, l.qty + qty) } : l));
          return [...c, { id: key, product: snapshot(product), qty: Math.min(max, qty), size, variant }];
        });
      }
      if (!silent) { toast(`${product.name} added to your bag`, "success"); openPanel("cart"); }
      return true;
    } catch (err) {
      toast(err.message, "error");
      return false;
    }
  }, [loggedIn, toast, openPanel]);

  const updateQty = useCallback(async (line, qty) => {
    const next = Math.max(1, Math.min(qty, line.stock || 9));
    try {
      if (loggedIn) setServerCart(await cartService.update(line.id, next));
      else setGuestCart(c => c.map(l => (l.id === line.id ? { ...l, qty: next } : l)));
    } catch (err) { toast(err.message, "error"); }
  }, [loggedIn, toast]);

  const removeLine = useCallback(async line => {
    try {
      if (loggedIn) setServerCart(await cartService.remove(line.id));
      else setGuestCart(c => c.filter(l => l.id !== line.id));
    } catch (err) { toast(err.message, "error"); }
  }, [loggedIn, toast]);

  const clearCart = useCallback(async () => {
    if (loggedIn) setServerCart(await cartService.clear().catch(() => ({ items: [] })));
    else setGuestCart([]);
  }, [loggedIn]);

  const reloadCart = useCallback(async () => {
    if (loggedIn) setServerCart(await cartService.get());
  }, [loggedIn]);

  const isWished = useCallback(p => wishlist.some(w => w._id === p._id || w.slug === p.slug), [wishlist]);

  const toggleWish = useCallback(async product => {
    const on = isWished(product);
    try {
      if (loggedIn) setServerWish(on ? await wishlistService.remove(product._id) : await wishlistService.add(product._id));
      else setGuestWish(w => (on ? w.filter(p => p.slug !== product.slug) : [...w, snapshot(product)]));
      toast(on ? `Removed ${product.name} from wishlist` : `${product.name} saved to wishlist`, on ? "info" : "success");
    } catch (err) { toast(err.message, "error"); }
  }, [isWished, loggedIn, toast]);

  const moveToCart = useCallback(async product => {
    if (product.sizes?.length) return false; // needs a size — caller sends the shopper to the product page
    if (await addToCart(product, { silent: true })) {
      await toggleWish(product);
      toast(`${product.name} moved to your bag`, "success");
      return true;
    }
    return false;
  }, [addToCart, toggleWish, toast]);

  const moveToWishlist = useCallback(async line => {
    if (!isWished(line.product)) await toggleWish(line.product);
    await removeLine(line);
  }, [isWished, toggleWish, removeLine]);

  const value = useMemo(() => ({
    lines, count: lines.reduce((n, l) => n + l.qty, 0), syncing,
    addToCart, updateQty, removeLine, clearCart, reloadCart, moveToWishlist,
    wishlist, isWished, toggleWish, moveToCart
  }), [lines, syncing, addToCart, updateQty, removeLine, clearCart, reloadCart, moveToWishlist, wishlist, isWished, toggleWish, moveToCart]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
