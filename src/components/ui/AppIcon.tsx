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
        <linearGradient id="app-folder-glass" x1="28" y1="54" x2="228" y2="214" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#222B3A" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#111620" stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id="app-bar-glass" x1="20" y1="34" x2="236" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E293B" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0.94" />
        </linearGradient>
        <linearGradient id="app-cobalt" x1="38" y1="48" x2="112" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>

      <rect
        x="20"
        y="34"
        width="216"
        height="44"
        rx="14"
        fill="url(#app-bar-glass)"
        stroke="#FFFFFF"
        strokeOpacity="0.24"
        strokeWidth="3"
      />
      <rect x="34" y="48" width="44" height="16" rx="5" fill="url(#app-cobalt)" />
      <rect x="88" y="48" width="38" height="16" rx="5" fill="#94A3B8" fillOpacity="0.38" />
      <rect x="136" y="48" width="38" height="16" rx="5" fill="#94A3B8" fillOpacity="0.26" />
      <circle cx="206" cy="56" r="7" fill="#60A5FA" fillOpacity="0.85" />

      <path
        d="M20 112 C20 99.85 29.85 90 42 90 H96 C103 90 109 93.4 113 98.8 L119 107 H214 C226.15 107 236 116.85 236 129 V194 C236 208.36 224.36 220 210 220 H46 C31.64 220 20 208.36 20 194 V112 Z"
        fill="url(#app-folder-glass)"
        stroke="#FFFFFF"
        strokeOpacity="0.26"
        strokeWidth="3"
      />

      <rect x="44" y="134" width="124" height="12" rx="6" fill="#F1F5F9" fillOpacity="0.72" />
      <rect x="44" y="160" width="168" height="10" rx="5" fill="#94A3B8" fillOpacity="0.34" />
      <rect x="44" y="182" width="108" height="10" rx="5" fill="#94A3B8" fillOpacity="0.24" />
      <rect x="184" y="134" width="28" height="12" rx="6" fill="#3B82F6" fillOpacity="0.85" />
    </svg>
  );
}
