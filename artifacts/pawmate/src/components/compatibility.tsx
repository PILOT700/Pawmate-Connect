import { Heart } from "lucide-react";
import { useT } from "@/lib/i18n";
import { compatBand } from "@/lib/compat-band";

/**
 * The three faces of one number (§2.2 of the design spec).
 *
 * The pill goes on a photograph, the badge in a list, the line in a header —
 * different sizes, one number. None of them lets colour carry the meaning
 * alone: every form states the score in figures beside it, so a member who
 * cannot separate sage from honey still reads 84.
 */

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
