import { Link } from "react-router-dom";
import { Emblem, FacebookIcon, InstagramIcon, MailIcon, PhoneIcon, PinIcon, PinterestIcon, YoutubeIcon } from "@/components/common";
import { useSettings } from "@/context";

const SOCIAL = [
  ["instagram", InstagramIcon, "Instagram"],
  ["facebook", FacebookIcon, "Facebook"],
  ["youtube", YoutubeIcon, "YouTube"],
  ["pinterest", PinterestIcon, "Pinterest"]
];

export function Footer() {
  const { settings, types } = useSettings();
  const c = settings.contact || {};

  return (
    <footer className="footer">
      <div className="footer__grid">
        <div className="footer__brand">
          <Link to="/" className="brand brand--footer">
            <Emblem className="brand__emblem" />
            <span className="brand__word">GAHNA</span>
          </Link>
          <p className="footer__note">{settings.tagline || "Fine jewellery, handcrafted in India."}</p>
          <div className="footer__social">
            {SOCIAL.filter(([k]) => settings.social?.[k]).map(([k, Icon, label]) => (
              <a key={k} href={settings.social[k]} target="_blank" rel="noopener noreferrer" aria-label={label}><Icon /></a>
            ))}
          </div>
        </div>
        <div>
          <h4>Shop</h4>
          {types.slice(0, 7).map(t => <Link key={t._id} to={`/category/${t.slug}`}>{t.name}</Link>)}
          <Link to="/shop">All Jewellery</Link>
        </div>
        <div>
          <h4>Help</h4>
          <Link to="/track-order">Track Your Order</Link>
          <Link to="/shipping-policy">Shipping Policy</Link>
          <Link to="/return-policy">Returns &amp; Refunds</Link>
          <Link to="/faq">FAQ</Link>
          <Link to="/jewellery-care">Jewellery Care Guide</Link>
          <Link to="/contact">Contact Us</Link>
        </div>
        <div>
          <h4>Company</h4>
          <Link to="/about">About Us</Link>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms">Terms &amp; Conditions</Link>
          <Link to="/account">My Account</Link>
        </div>
        <div className="footer__contact">
          <h4>Visit Us</h4>
          {c.address && <p><PinIcon size={16} /> {c.address}</p>}
          {c.phone && <p><PhoneIcon size={16} /> <a href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phone}</a></p>}
          {c.email && <p><MailIcon size={16} /> <a href={`mailto:${c.email}`}>{c.email}</a></p>}
          {c.hours && <p className="muted-light">{c.hours}</p>}
        </div>
      </div>
      <div className="footer__bottom">
        <span>© {new Date().getFullYear()} {settings.siteName || "GAHNA"} Fine Jewellery. All rights reserved.</span>
        {settings.gstNumber && <span>GSTIN: {settings.gstNumber}</span>}
      </div>
    </footer>
  );
}
