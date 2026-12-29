/** The robot's head. The same drawing as app/icon.svg. */
export const LogoMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden>
    <rect width="64" height="64" rx="16" fill="#7d3181" />
    <path d="M32 17v-5" stroke="#dfbbe6" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="32" cy="10.5" r="4" fill="#dfbbe6" />
    <rect x="6.5" y="28" width="9" height="15" rx="4.5" fill="#dfbbe6" />
    <rect x="48.5" y="28" width="9" height="15" rx="4.5" fill="#dfbbe6" />
    <rect x="11" y="17" width="42" height="37" rx="15" fill="#fff" />
    <rect x="16.5" y="22.5" width="31" height="26" rx="10.5" fill="#2a0f2c" />
    <circle cx="25" cy="33" r="4" fill="#dfbbe6" />
    <circle cx="39" cy="33" r="4" fill="#dfbbe6" />
    <path d="M27 41.5c3 2.4 7 2.4 10 0" fill="none" stroke="#dfbbe6" strokeWidth="2.8" strokeLinecap="round" />
  </svg>
);
