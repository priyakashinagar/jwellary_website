import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation } from "react-router-dom";
import { BagIcon, ChevronIcon, Emblem, HeartIcon, SafeImg, SearchIcon, UserIcon } from "@/components/common";
import { useAuth, useSettings, useShop, useUI } from "@/context";

function Badge({ count }) {
  return <span key={count} className={`badge${count > 0 ? " has-items bump" : ""}`}>{count}</span>;
}

/** Desktop mega menu listing jewellery types (with subcategories), materials and occasions. */
function MegaMenu({ types, materials, occasions, onNavigate }) {
  return (
    <div className="mega" role="menu">
      <div className="mega__inner">
        <div className="mega__cols">
          {types.map(t => (
            <div key={t._id} className="mega__col">
              <Link to={`/category/${t.slug}`} className="mega__title" onClick={onNavigate}>{t.name}</Link>
              {t.children.map(c => (
                <Link key={c._id} to={`/category/${c.slug}`} onClick={onNavigate}>{c.name}</Link>
              ))}
            </div>
          ))}
        </div>
        <div className="mega__side">
          <span className="mega__label">Shop by Material</span>
          {materials.map(m => <Link key={m._id} to={`/category/${m.slug}`} onClick={onNavigate}>{m.name}</Link>)}
          <span className="mega__label">Shop by Occasion</span>
          {occasions.map(o => <Link key={o._id} to={`/category/${o.slug}`} onClick={onNavigate}>{o.name}</Link>)}
        </div>
        {occasions[0] && (
          <Link to={`/category/${occasions[0].slug}`} className="mega__promo" onClick={onNavigate}>
            <SafeImg src={occasions[0].image} w={500} alt={occasions[0].name} />
            <span>{occasions[0].name}<small>Explore the edit →</small></span>
          </Link>
        )}
      </div>
    </div>
  );
}

/** Mobile slide-in menu with collapsible category groups (portalled above the page scrim). */
function MobileMenu({ open, types, materials, occasions, onClose, isLoggedIn }) {
  const [expanded, setExpanded] = useState(null);
  return createPortal(
    <nav className={`mobile-menu${open ? " is-open" : ""}`} aria-label="Mobile menu" aria-hidden={!open}>
      <Link to="/shop" onClick={onClose} className="mobile-menu__link">All Jewellery</Link>
      {types.map(t => (
        <div key={t._id} className={`mobile-menu__group${expanded === t._id ? " is-open" : ""}`}>
          <div className="mobile-menu__row">
            <Link to={`/category/${t.slug}`} onClick={onClose}>{t.name}</Link>
            {t.children.length > 0 && (
              <button onClick={() => setExpanded(expanded === t._id ? null : t._id)} aria-label={`Show ${t.name} subcategories`} aria-expanded={expanded === t._id}>
                <ChevronIcon dir="down" size={16} />
              </button>
            )}
          </div>
          <div className="mobile-menu__sub">
            {t.children.map(c => <Link key={c._id} to={`/category/${c.slug}`} onClick={onClose}>{c.name}</Link>)}
          </div>
        </div>
      ))}
      <span className="mobile-menu__label">Material</span>
      {materials.map(m => <Link key={m._id} to={`/category/${m.slug}`} onClick={onClose} className="mobile-menu__link">{m.name}</Link>)}
      <span className="mobile-menu__label">Occasion</span>
      {occasions.map(o => <Link key={o._id} to={`/category/${o.slug}`} onClick={onClose} className="mobile-menu__link">{o.name}</Link>)}
      <span className="mobile-menu__label">Help</span>
      <Link to={isLoggedIn ? "/account" : "/login"} onClick={onClose} className="mobile-menu__link">{isLoggedIn ? "My Account" : "Login / Register"}</Link>
      <Link to="/track-order" onClick={onClose} className="mobile-menu__link">Track Order</Link>
      <Link to="/contact" onClick={onClose} className="mobile-menu__link">Contact Us</Link>
    </nav>,
    document.body
  );
}

export function Header() {
  const { types, materials, occasions } = useSettings();
  const { count, wishlist } = useShop();
  const { isLoggedIn, user } = useAuth();
  const { panel, openPanel, closePanel } = useUI();
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const location = useLocation();
  const menuOpen = panel === "menu";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on navigation
  useEffect(() => { setMega(false); }, [location.pathname, location.search]);

  const gold = materials.find(m => m.matchValue === "gold");
  const diamond = materials.find(m => m.matchValue === "diamond");
  const bridal = occasions.find(o => o.matchValue === "bridal");
  const gifting = occasions.find(o => o.matchValue === "gifting");

  return (
    <header className={`header${scrolled ? " is-scrolled" : ""}`}>
      <div className="header__inner">
        <button className={`icon-btn menu-toggle${menuOpen ? " is-open" : ""}`} aria-label="Menu" aria-expanded={menuOpen} onClick={() => (menuOpen ? closePanel() : openPanel("menu"))}>
          <span /><span /><span />
        </button>

        <Link to="/" className="brand" aria-label="GAHNA home">
          <Emblem className="brand__emblem" />
          <span className="brand__word">GAHNA</span>
        </Link>

        <nav className="nav" aria-label="Main">
          <div className="nav__mega" onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)}>
            <NavLink to="/shop" onFocus={() => setMega(true)} aria-haspopup="true" aria-expanded={mega}>Jewellery</NavLink>
            {mega && types.length > 0 && <MegaMenu types={types} materials={materials} occasions={occasions} onNavigate={() => setMega(false)} />}
          </div>
          {gold && <NavLink to={`/category/${gold.slug}`}>Gold</NavLink>}
          {diamond && <NavLink to={`/category/${diamond.slug}`}>Diamond</NavLink>}
          {bridal && <NavLink to={`/category/${bridal.slug}`}>Bridal</NavLink>}
          {gifting && <NavLink to={`/category/${gifting.slug}`}>Gifting</NavLink>}
          <NavLink to="/about">Our Story</NavLink>
        </nav>

        <div className="header__actions">
          <button className="icon-btn" aria-label="Search" onClick={() => openPanel("search")}><SearchIcon /></button>
          <Link className="icon-btn hide-sm" to={isLoggedIn ? "/account" : "/login"} aria-label={isLoggedIn ? `Account — ${user.name}` : "Login"}><UserIcon /></Link>
          <Link className="icon-btn hide-sm" to="/wishlist" aria-label="Wishlist"><HeartIcon /><Badge count={wishlist.length} /></Link>
          <button className="icon-btn" aria-label="Shopping bag" onClick={() => openPanel("cart")}><BagIcon /><Badge count={count} /></button>
        </div>
      </div>
      <MobileMenu open={menuOpen} types={types} materials={materials} occasions={occasions} onClose={closePanel} isLoggedIn={isLoggedIn} />
    </header>
  );
}
