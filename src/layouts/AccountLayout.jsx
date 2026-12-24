import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BoxIcon, HeartIcon, LockIcon, LogoutIcon, PageHero, PinIcon, UserIcon } from "@/components/common";
import { useAuth, useUI } from "@/context";

const LINKS = [
  ["/account", "My Profile", UserIcon, true],
  ["/account/orders", "My Orders", BoxIcon],
  ["/account/wishlist", "My Wishlist", HeartIcon],
  ["/account/addresses", "Saved Addresses", PinIcon],
  ["/account/change-password", "Change Password", LockIcon]
];

/** My Account shell: sidebar navigation + the selected account page. */
export default function AccountLayout() {
  const { user, logout } = useAuth();
  const { toast } = useUI();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    toast("You have been logged out");
    navigate("/");
  };

  return (
    <>
      <PageHero compact title={`Namaste, ${user?.name?.split(" ")[0] || "there"}`} eyebrow="My Account" crumbs={[{ label: "My Account" }]} />
      <div className="account">
        <aside className="account__nav" aria-label="Account navigation">
          {LINKS.map(([to, label, Icon, end]) => (
            <NavLink key={to} to={to} end={end}><Icon size={18} /> {label}</NavLink>
          ))}
          <button onClick={onLogout}><LogoutIcon size={18} /> Logout</button>
        </aside>
        <section className="account__content">
          <Outlet />
        </section>
      </div>
    </>
  );
}
