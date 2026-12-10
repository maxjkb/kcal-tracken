import { SUPPLEMENT_CATEGORY_COLORS, type SupplementCategory } from '../lib/db'

/**
 * A small colored, iconified badge for a supplement's category — the main
 * fix behind "mehr Farbe, weniger klinisch": every row/card used to be plain
 * black-on-white/glass with no color anywhere except the accent-blue
 * checkmark, the same "es fehlt an Farbe" complaint the Einstellungen redesign
 * answered for its own menu (see index.css's --color-supp-* block comment).
 *
 * Sized via `className` (the caller picks h-9 w-9 for a list row, h-7 w-7 for
 * a denser context, etc.) rather than a fixed size baked in here, matching
 * how SettingsSheet's own icon badges work.
 */
export function SupplementCategoryBadge({ category, className = 'h-9 w-9' }: { category: SupplementCategory; className?: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-xl text-white ${className}`}
      style={{ background: SUPPLEMENT_CATEGORY_COLORS[category] }}
    >
      <CategoryIcon category={category} />
    </span>
  )
}

/**
 * v2.7 redraw (explicit request: "überarbeiten – größer – symmetrisch"):
 * one consistent set instead of eight glyphs drawn ad hoc. Every glyph is
 * mirror-symmetric about the 24×24 box's vertical centre line (the capsule
 * point-symmetric about its centre) and spans roughly the same 3–21 area,
 * so they all sit optically centred in the badge at the same visual weight;
 * one stroke width (2), round caps and joins throughout. Sized as a share
 * of the badge (62%) rather than a fixed rem, so the h-9 list badge and the
 * h-10 detail badge both get a proportionally larger glyph than before.
 */
function CategoryIcon({ category }: { category: SupplementCategory }) {
  const props = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className: 'h-[62%] w-[62%]',
    'aria-hidden': true,
  }
  switch (category) {
    case 'build_muscle':
      // Dumbbell: bar plus two plates per side, mirrored.
      return (
        <svg {...props}>
          <path d="M8 12h8" />
          <rect x="5" y="6.5" width="3" height="11" rx="1.2" />
          <rect x="16" y="6.5" width="3" height="11" rx="1.2" />
          <path d="M2.5 9.5v5M21.5 9.5v5" />
        </svg>
      )
    case 'endurance':
      // Lightning bolt, centred on x = 12.
      return (
        <svg {...props}>
          <path d="M13.5 2.5 5.5 13h6l-1 8.5 8-10.5h-6l1-8.5Z" />
        </svg>
      )
    case 'recovery':
      // Crescent moon with a small star, balanced around the centre.
      return (
        <svg {...props}>
          <path d="M19.5 14.2A7.8 7.8 0 1 1 9.8 4.5a6.2 6.2 0 0 0 9.7 9.7Z" />
          <path d="M17 3.5v3M15.5 5h3" />
        </svg>
      )
    case 'joints':
      // Bone, horizontal and mirrored.
      return (
        <svg {...props}>
          <path d="M16 10v-.5a2.5 2.5 0 1 1 3.5 2.5 2.5 2.5 0 1 1-3.5 2.5V14H8v.5a2.5 2.5 0 1 1-3.5-2.5A2.5 2.5 0 1 1 8 9.5v.5Z" />
        </svg>
      )
    case 'immune':
      // Shield with a check.
      return (
        <svg {...props}>
          <path d="M12 2.5 19.5 5.5v6c0 4.8-3.2 8.2-7.5 10-4.3-1.8-7.5-5.2-7.5-10v-6Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      )
    case 'cognition':
      // Focus target: two concentric rings and a centre dot.
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="12" cy="12" r="0.6" fill="currentColor" />
        </svg>
      )
    case 'gut':
      // Upright leaf with its centre vein.
      return (
        <svg {...props}>
          <path d="M12 3c4.6 3.1 6.5 6.6 6.5 10a6.5 6.5 0 0 1-13 0c0-3.4 1.9-6.9 6.5-10Z" />
          <path d="M12 9v12" />
        </svg>
      )
    case 'general_health':
      // Capsule at 45°, point-symmetric about the centre.
      return (
        <svg {...props}>
          <g transform="rotate(-45 12 12)">
            <rect x="3" y="8" width="18" height="8" rx="4" />
            <path d="M12 8v8" />
          </g>
        </svg>
      )
  }
}
