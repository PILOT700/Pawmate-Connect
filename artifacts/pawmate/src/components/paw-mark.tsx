/**
 * The Pawmate paw, as one drawing.
 *
 * The geometry is lucide's `PawPrint` — the same three toes and pad the logo in
 * the header uses — but written out here rather than imported, because this one
 * is filled and lucide only ships the outline. Two versions of the same mark
 * in the same app is how a brand starts drifting, so both sides live in one
 * file: the header keeps the outline at 24px, everything small uses this.
 *
 * The hairline stroke on top of the fill is not decoration. Filled shapes at
 * 12px lose about half a pixel to antialiasing on every edge; the stroke pays
 * that back so the toes stay round instead of turning into specks.
 */
export function PawMark({
  size = 12,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth={1.2}
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <circle cx="11" cy="4" r="2" />
      <circle cx="18" cy="8" r="2" />
      <circle cx="20" cy="16" r="2" />
      <path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z" />
    </svg>
  );
}
