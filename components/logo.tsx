// The DraftSensei mark: a bold D on a gold squircle, with a dot in its bowl
// for the pick slot. Chosen by the owner on 30 Dec 2026 from three sketches
// (a D monogram, a draft board, a MOBA map) because it still reads at 16px.
// No hooks and colours as props, so the same drawing makes the favicon and
// the home-screen icons in app/icon.tsx and app/apple-icon.tsx.

type MarkProps = {
  size?: number | string;
  gold?: string;
  ink?: string;
  // Corner of the squircle, out of 100. Icons that the phone masks itself
  // pass 0 and let the phone round them.
  radius?: number;
  className?: string;
};

export function LogoMark({ size = 32, gold = '#f0b43c', ink = '#0b1221', radius = 24, className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="100" height="100" rx={radius} fill={gold} />
      <path d="M26 22h22c18 0 30 11 30 28S66 78 48 78H26z" fill={ink} />
      <path d="M40 34h8c10 0 16 6 16 16s-6 16-16 16h-8z" fill={gold} />
      <circle cx="52" cy="50" r="6" fill={ink} />
    </svg>
  );
}

// The mark and the name, as the top bar shows them: DRAFT in white, SENSEI
// in gold.
export function Logo({ className }: { className?: string }) {
  return (
    <span className={className}>
      <span className="flex items-center gap-2">
        <LogoMark size={28} className="shrink-0" />
        <span className="font-display text-xl font-semibold uppercase tracking-wider">
          Draft<span className="text-primary">Sensei</span>
        </span>
      </span>
    </span>
  );
}
