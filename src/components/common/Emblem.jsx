// SVG symbol rendered once, reused everywhere via <Emblem />
export function EmblemDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <symbol id="emblem" viewBox="0 0 200 260">
        <ellipse cx="100" cy="130" rx="90" ry="116" fill="none" stroke="currentColor" strokeWidth="5" />
        <ellipse cx="100" cy="130" rx="79" ry="105" fill="none" stroke="currentColor" strokeWidth="3" />
        <rect x="78" y="4" width="44" height="20" rx="10" fill="#2a030a" stroke="currentColor" strokeWidth="5" />
        <rect x="78" y="236" width="44" height="20" rx="10" fill="#2a030a" stroke="currentColor" strokeWidth="5" />
        <rect x="0" y="108" width="20" height="44" rx="10" fill="#2a030a" stroke="currentColor" strokeWidth="5" />
        <rect x="180" y="108" width="20" height="44" rx="10" fill="#2a030a" stroke="currentColor" strokeWidth="5" />
        <text x="100" y="166" textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="108" fontWeight="500" fill="currentColor">G</text>
      </symbol>
    </svg>
  );
}

export function Emblem({ className }) {
  return <svg className={className} aria-hidden="true"><use href="#emblem" /></svg>;
}
