interface AppIconProps {
  size?: number;
  className?: string;
}

export function AppIcon({ size = 20, className = '' }: AppIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <radialGradient id="app-fd-glow" cx="50%" cy="46%" r="48%">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.34" />
          <stop offset="65%" stopColor="#2563EB" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="app-fd-back" x1="30" y1="74" x2="226" y2="216" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.92" />
          <stop offset="52%" stopColor="#2563EB" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.94" />
        </linearGradient>
        <linearGradient id="app-fd-front" x1="28" y1="106" x2="228" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#243147" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0.94" />
        </linearGradient>
        <linearGradient id="app-fd-rim" x1="28" y1="104" x2="228" y2="216" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
          <stop offset="45%" stopColor="#93C5FD" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="app-fd-bar" x1="28" y1="30" x2="228" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E293B" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0.96" />
        </linearGradient>
        <linearGradient id="app-fd-tile" x1="42" y1="42" x2="100" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>

      <circle cx="128" cy="134" r="112" fill="url(#app-fd-glow)" />

      <rect
        x="30"
        y="32"
        width="196"
        height="38"
        rx="13"
        fill="url(#app-fd-bar)"
        stroke="#FFFFFF"
        strokeOpacity="0.22"
        strokeWidth="3"
      />
      <rect x="44" y="43" width="52" height="16" rx="6" fill="url(#app-fd-tile)" />
      <rect x="106" y="43" width="38" height="16" rx="6" fill="#94A3B8" fillOpacity="0.34" />
      <rect x="154" y="43" width="32" height="16" rx="6" fill="#94A3B8" fillOpacity="0.22" />
      <circle cx="204" cy="51" r="7" fill="#60A5FA" />

      <path
        d="M30 106 C30 92.75 40.75 82 54 82 H102 C110 82 117.2 85.8 122 92.2 L129.5 102 H202 C215.25 102 226 112.75 226 126 V188 C226 205.67 211.67 220 194 220 H62 C44.33 220 30 205.67 30 188 V106 Z"
        fill="url(#app-fd-back)"
      />

      <rect
        x="30"
        y="112"
        width="196"
        height="108"
        rx="26"
        fill="url(#app-fd-front)"
        stroke="url(#app-fd-rim)"
        strokeWidth="3.5"
      />

      <rect x="54" y="138" width="96" height="14" rx="7" fill="#F8FAFC" fillOpacity="0.9" />
      <rect x="164" y="138" width="38" height="14" rx="7" fill="#60A5FA" />
      <rect x="54" y="164" width="148" height="11" rx="5.5" fill="#94A3B8" fillOpacity="0.42" />
      <rect x="54" y="186" width="112" height="11" rx="5.5" fill="#94A3B8" fillOpacity="0.26" />
    </svg>
  );
}
