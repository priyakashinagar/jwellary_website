import { DiamondIcon, Emblem, ExchangeIcon, ShieldIcon } from "@/components/common";

/** Split card used by login / register / OTP / password pages. */
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <section className="auth">
      <aside className="auth__side velvet">
        <Emblem className="auth__emblem" />
        <h2>Welcome to <em>GAHNA</em></h2>
        <ul>
          <li><ShieldIcon size={18} /> Track orders &amp; easy returns</li>
          <li><DiamondIcon size={18} /> Save your wishlist across devices</li>
          <li><ExchangeIcon size={18} /> Faster checkout with saved addresses</li>
        </ul>
      </aside>
      <div className="auth__card">
        <h1>{title}</h1>
        {subtitle && <p className="auth__sub">{subtitle}</p>}
        {children}
        {footer && <div className="auth__foot">{footer}</div>}
      </div>
    </section>
  );
}
