import { PawPrint } from "lucide-react";
import { useT } from "@/lib/i18n";

/**
 * An owner and their animal, drawn as one thing.
 *
 * This is the product's signature (§2.1 of the design spec): everywhere a
 * member appears, the pet appears with them. A bare avatar says "another dating
 * app"; the pair says what this one is for. So there is no variant of this
 * component that draws the person alone — a member with no pet on file gets a
 * paw in the second circle, which reads as "not added yet" rather than as an
 * inconsistency.
 *
 * The two images are decorative and the wrapper carries the label, because a
 * screen reader announcing "Оливия. Барсик." twice per row is noise. One
 * element, one name.
 */

const SIZES = {
  /** Profile header. */
  lg: { owner: 96, pet: 40 },
  /** Lists — matches, likes, conversations. */
  md: { owner: 56, pet: 24 },
  /** Screen headers, where the duet sits beside a title. */
  sm: { owner: 38, pet: 18 },
} as const;

export type DuetSize = keyof typeof SIZES;

const OWNER_FALLBACK = "/profile1.png";
const PET_FALLBACK = "/pet1.png";

export interface DuetProps {
  ownerName: string;
  ownerAvatarUrl?: string | null;
  petName?: string | null;
  petPhotoUrl?: string | null;
  size?: DuetSize;
  /**
   * The colour of the ring separating the pet from the photo behind it. It has
   * to match whatever the duet is sitting on, which is why it is a prop rather
   * than a constant — `cream` on a card, `ivory` on the page, something else
   * over a photograph.
   */
  ringColor?: string;
  className?: string;
}

export function Duet({
  ownerName,
  ownerAvatarUrl,
  petName,
  petPhotoUrl,
  size = "md",
  ringColor = "var(--cream)",
  className = "",
}: DuetProps) {
  const t = useT();
  const { owner, pet } = SIZES[size];

  const label = petName
    ? t("duet.pair", { owner: ownerName, pet: petName })
    : t("duet.noPet", { owner: ownerName });

  // The ring scales a little with the circle so it stays a hairline on `sm`
  // and still reads as a separation on `lg`.
  const ring = size === "lg" ? 3 : 2.5;

  return (
    <div
      className={`relative flex-shrink-0 ${className}`}
      style={{ width: owner, height: owner }}
      role="img"
      aria-label={label}
      data-testid="duet"
    >
      <img
        src={ownerAvatarUrl || OWNER_FALLBACK}
        alt=""
        aria-hidden="true"
        className="w-full h-full rounded-full object-cover"
        style={{ backgroundColor: "var(--cream)" }}
        loading="lazy"
      />

      <span
        className="absolute grid place-items-center rounded-full overflow-hidden"
        style={{
          width: pet,
          height: pet,
          right: -ring,
          bottom: -ring,
          boxShadow: `0 0 0 ${ring}px ${ringColor}`,
          backgroundColor: "var(--cream)",
        }}
      >
        {petName ? (
          <img
            src={petPhotoUrl || PET_FALLBACK}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <PawPrint
            aria-hidden="true"
            style={{ width: pet * 0.55, height: pet * 0.55, color: "var(--stone)" }}
            strokeWidth={2}
          />
        )}
      </span>
    </div>
  );
}
