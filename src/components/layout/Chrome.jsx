// Small pieces of site chrome: announcement bar, mobile bottom nav, toast, scroll restoration
import { useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { BagIcon, GridIcon, HeartIcon, HomeIcon, UserIcon } from "@/components/common";
import { useAuth, useSettings, useShop, useUI } from "@/context";

export function Announcement() {
  const { settings } = useSettings();
  const items = settings.announcements || [];
  if (!items.length) return null;
  return (
    <div className="announce" aria-label="Announcements">
      <div className="announce__track">
        {items.map(t => <span key={t}>{t}</span>)}
      </div>
    </div>
  );
}

export function MobileNav() {
  const { count, wishlist } = useShop();
  const { isLoggedIn } = useAuth();
  const { openPanel } = useUI();
  return (
    <nav className="mobile-nav" aria-label="Quick navigation">
      <NavLink to="/" end><HomeIcon /><span>Home</span></NavLink>
      <NavLink to="/shop"><GridIcon /><span>Shop</span></NavLink>
      <NavLink to="/wishlist"><HeartIcon /><span>Wishlist</span>{wishlist.length > 0 && <i>{wishlist.length}</i>}</NavLink>
      <NavLink to={isLoggedIn ? "/account" : "/login"}><UserIcon /><span>Account</span></NavLink>
      <button onClick={() => openPanel("cart")}><BagIcon /><span>Bag</span>{count > 0 && <i>{count}</i>}</button>
    </nav>
  );
}

export function Toast() {
  const { toastState } = useUI();
  return (
    <div className={`toast${toastState ? ` is-show toast--${toastState.tone}` : ""}`} role="status" aria-live="polite">
      {toastState?.text}
    </div>
  );
}

/** Scrolls to the top on page change (or to #hash targets), and closes open panels. */
export function ScrollManager() {
  const { pathname, hash } = useLocation();
  const { closePanel } = useUI();
  useEffect(() => {
    closePanel();
    if (hash) {
      requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }));
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash]);
  return null;
}
