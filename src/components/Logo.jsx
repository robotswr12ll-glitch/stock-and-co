// Inline SVG brand mark: "S&Co" monogram on a restrained dark-and-mint tile.
export default function Logo({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Stock & Co logo"
      className="shrink-0"
    >
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="14"
        fill="var(--logo-bg)"
        stroke="var(--logo-border)"
        strokeWidth="3"
      />
      <text
        x="32"
        y="41"
        textAnchor="middle"
        fontFamily="Inter, Arial, sans-serif"
        fontSize="24"
        fontWeight="700"
        fill="var(--logo-mark)"
      >
        S&amp;Co
      </text>
    </svg>
  );
}
