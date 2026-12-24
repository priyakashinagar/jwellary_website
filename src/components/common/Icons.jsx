// Line icons (24×24, stroke = currentColor)
const I = ({ children, size, className = "", ...rest }) => (
  <svg viewBox="0 0 24 24" className={`icon ${className}`.trim()} width={size} height={size} aria-hidden="true" {...rest}>{children}</svg>
);

export const SearchIcon = p => <I {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></I>;
export const HeartIcon = p => <I {...p}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></I>;
export const BagIcon = p => <I {...p}><path d="M6 8h12l-1 12H7L6 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></I>;
export const UserIcon = p => <I {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></I>;
export const HomeIcon = p => <I {...p}><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" /></I>;
export const GridIcon = p => <I {...p}><rect x="4" y="4" width="6" height="6" /><rect x="14" y="4" width="6" height="6" /><rect x="4" y="14" width="6" height="6" /><rect x="14" y="14" width="6" height="6" /></I>;
export const ListIcon = p => <I {...p}><rect x="4" y="5" width="5" height="5" /><rect x="4" y="14" width="5" height="5" /><path d="M12 7h8M12 16h8" /></I>;
export const FilterIcon = p => <I {...p}><path d="M4 6h16M7 12h10M10 18h4" /></I>;
export const CloseIcon = p => <I {...p}><path d="M6 6l12 12M18 6L6 18" /></I>;
export const ChevronIcon = ({ dir = "right", ...p }) => (
  <I {...p} style={{ transform: { right: "none", left: "rotate(180deg)", down: "rotate(90deg)", up: "rotate(-90deg)" }[dir] }}><path d="M9 5l7 7-7 7" /></I>
);
export const PlusIcon = p => <I {...p}><path d="M12 5v14M5 12h14" /></I>;
export const MinusIcon = p => <I {...p}><path d="M5 12h14" /></I>;
export const CheckIcon = p => <I {...p}><path d="M5 12l5 5 9-10" /></I>;
export const TruckIcon = p => <I {...p}><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.6" /><circle cx="17" cy="17.5" r="1.6" /></I>;
export const ShieldIcon = p => <I {...p}><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" /><path d="M9 12l2 2 4-4" /></I>;
export const ExchangeIcon = p => <I {...p}><path d="M4 9h13l-3-3M20 15H7l3 3" /></I>;
export const DiamondIcon = p => <I {...p}><path d="M6 4h12l3 5-9 11L3 9z" /><path d="M3 9h18M9 4l3 16 3-16" /></I>;
export const PhoneIcon = p => <I {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></I>;
export const MailIcon = p => <I {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></I>;
export const PinIcon = p => <I {...p}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></I>;
export const ClockIcon = p => <I {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></I>;
export const TrashIcon = p => <I {...p}><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" /></I>;
export const EditIcon = p => <I {...p}><path d="M4 20h4L19 9l-4-4L4 16z" /></I>;
export const ZoomIcon = p => <I {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4M11 8v6M8 11h6" /></I>;
export const BoxIcon = p => <I {...p}><path d="M4 7l8-4 8 4v10l-8 4-8-4z" /><path d="M4 7l8 4 8-4M12 11v10" /></I>;
export const LogoutIcon = p => <I {...p}><path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" /></I>;
export const LockIcon = p => <I {...p}><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></I>;
export const GiftIcon = p => <I {...p}><rect x="4" y="9" width="16" height="11" /><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9c2 0 6 0 6-1.5S14 5 12 9" /></I>;
export const StarIcon = ({ filled, ...p }) => <I {...p} className={filled ? "icon--fill" : ""}><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z" /></I>;
export const InstagramIcon = p => <I {...p}><rect x="4" y="4" width="16" height="16" rx="5" /><circle cx="12" cy="12" r="3.6" /><circle cx="17" cy="7" r=".6" /></I>;
export const FacebookIcon = p => <I {...p}><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" /></I>;
export const YoutubeIcon = p => <I {...p}><rect x="3" y="6" width="18" height="12" rx="4" /><path d="M10 9.5v5l4.5-2.5z" /></I>;
export const PinterestIcon = p => <I {...p}><circle cx="12" cy="12" r="8.5" /><path d="M10.5 20l1.8-8.5M11 14c3 1 5.5-1 5.5-4a4.5 4.5 0 0 0-9 .5c0 1 .4 2 1 2.5" /></I>;
export const WhatsappIcon = p => <I {...p}><path d="M4 20l1.3-4A8 8 0 1 1 8 18.8z" /><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z" /></I>;
