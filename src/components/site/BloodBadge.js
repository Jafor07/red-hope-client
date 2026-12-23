const SIZES = {
  sm: "h-8",
  md: "h-11",
  lg: "h-14",
  xl: "h-20",
};

const TONES = {
  primary: { drop: "text-primary", text: "#ffffff" },
  navy: { drop: "text-secondary", text: "#ffffff" },
  light: { drop: "text-white", text: "#14213D" },
};

/**
 * RoktoSetu's signature blood group badge: a drop shape with the group
 * written inside. Pure SVG so it stays sharp at every size and can be used
 * in server and client components.
 *
 * tone: "primary" (crimson drop), "navy" (navy drop), "light" (white drop
 * for navy backgrounds).
 */
export default function BloodBadge({
  group,
  size = "md",
  tone = "primary",
  className = "",
  decorative = false,
}) {
  const label = typeof group === "string" && group.length > 0 ? group : "?";
  const { drop, text } = TONES[tone] ?? TONES.primary;
  const fontSize = label.length >= 3 ? 12.5 : 15;

  return (
    <svg
      viewBox="0 0 48 56"
      className={`${SIZES[size] ?? SIZES.md} w-auto shrink-0 ${drop} ${className}`}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : `Blood group ${label}`}
      aria-hidden={decorative ? "true" : undefined}
    >
      <path
        d="M24 2C15.5 13.2 6 24.3 6 36.5a18 18 0 0 0 36 0C42 24.3 32.5 13.2 24 2Z"
        fill="currentColor"
      />
      <text
        x="24"
        y="37"
        textAnchor="middle"
        dominantBaseline="central"
        fill={text}
        fontSize={fontSize}
        fontWeight="700"
        letterSpacing="-0.02em"
        style={{ fontFamily: "var(--font-display), sans-serif" }}
      >
        {label}
      </text>
    </svg>
  );
}
