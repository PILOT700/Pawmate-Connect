import { Heart } from "lucide-react";
import { useT } from "@/lib/i18n";
import { compatBand } from "@/lib/compat-band";

/**
 * The three faces of one number (§2.2 of the design spec).
 *
 * The arc goes on a photograph, the badge in a list, the line in a header —
 * different sizes, one colour rule. None of them lets colour carry the meaning
 * alone: every form states the score in figures beside it, so a member who
 * cannot separate sage from honey still reads 84.
 */

const CIRCUMFERENCE = 2 * Math.PI * 33;

/**
 * The ring for the discover card: r=33 in a 78×78 box, starting at twelve
 * o'clock.
 *
 * White text and a white track, because this sits over a photograph — that is
 * what the spec's `rgba(255,255,255,.3)` track already assumed. The scrim
 * underneath is not decoration: a golden-hour photograph can be bright exactly
 * where the ring lands, and white on bright is nothing at all.
 */
export function CompatArc({ score, className = "" }: { score: number; className?: string }) {
  const t = useT();
  const band = compatBand(score);
  const filled = Math.max(0, Math.min(score, 100)) / 100;

  return (
    /*
     * The outer box takes whatever positioning the caller wants — the discover
     * card places it `absolute` in a corner. A `relative` here collides with
     * that: Tailwind resolves the two by stylesheet order, not by the order
     * they are written, so the arc landed in the wrong corner. The inner box is
     * what the scrim positions against, and that one is always relative.
     */
    <div
      className={className}
      style={{ width: 78, height: 78 }}
      role="img"
      aria-label={t("compat.line", { score, label: t(band.labelKey) })}
      data-testid="compat-arc"
    >
      <div className="relative w-full h-full">
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(28,34,20,.55), rgba(28,34,20,.18) 70%, transparent)" }}
      />
      <svg width="78" height="78" viewBox="0 0 78 78" aria-hidden="true" className="relative">
        <circle cx="39" cy="39" r="33" fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="5" />
        <circle
          cx="39"
          cy="39"
          r="33"
          fill="none"
          stroke={band.color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - filled)}
          transform="rotate(-90 39 39)"
        />
        <text
          x="39"
          y="40"
          textAnchor="middle"
          fill="#fff"
          style={{ font: "500 1.5rem/1 var(--font-display)" }}
        >
          {score}
        </text>
        <text
          x="39"
          y="53"
          textAnchor="middle"
          fill="rgba(255,255,255,.85)"
          style={{ font: "700 .6rem/1 var(--font-ui)", letterSpacing: ".08em" }}
        >
          {t("compat.arcCaption")}
        </text>
      </svg>
      </div>
    </div>
  );
}

/**
 * The list form: the number in `deep`, the band in the border around it.
 *
 * The colour moved to the border when the palette was measured — `sage` and
 * `honey` as text on cream are 2.71 and 2.62, and a 12px numeral is the worst
 * place to spend contrast.
 */
export function CompatBadge({ score, className = "" }: { score: number; className?: string }) {
  const t = useT();
  const band = compatBand(score);

  return (
    <span
      className={`inline-flex items-center justify-center px-2 h-[22px] min-w-[30px] text-xs ${className}`}
      style={{
        border: `1px solid ${band.color}`,
        borderRadius: "var(--radius-pill)",
        color: "var(--deep)",
        fontFamily: "var(--font-display)",
        fontWeight: 500,
      }}
      title={t("compat.line", { score, label: t(band.labelKey) })}
      data-testid="compat-badge"
    >
      {score}
    </span>
  );
}

/** The header form: no graphic at all, just the sentence. */
export function CompatLine({ score, className = "" }: { score: number; className?: string }) {
  const t = useT();
  const band = compatBand(score);

  return (
    <p
      className={`text-xs ${className}`}
      style={{ color: "var(--bark)" }}
      data-testid="compat-line"
    >
      {t("compat.line", { score, label: t(band.labelKey) })}
    </p>
  );
}

/**
 * The card form: a pill in the corner of a photograph.
 *
 * One green whatever the score, which is the exception to §2.2 rather than an
 * oversight — the colour here is the app's own green, not the band's, so it
 * says "this is a match score" and leaves the number to say how good. Chosen
 * over the arc deliberately; the trade is written down in the spec.
 */
export function CompatPill({ score, className = "" }: { score: number; className?: string }) {
  const t = useT();

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold text-white ${className}`}
      style={{ background: "var(--match-pill)", borderRadius: "var(--radius-pill)", boxShadow: "var(--shadow-app)" }}
      data-testid="compat-pill"
    >
      <Heart className="w-3 h-3 fill-white" aria-hidden="true" />
      {t("discover.match", { percent: score })}
    </div>
  );
}
