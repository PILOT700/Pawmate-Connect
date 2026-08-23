import type { TranslationKey } from "@/lib/i18n";

/**
 * Which band a compatibility score falls into, and the one colour that band
 * gets everywhere.
 *
 * This is the whole point of §2.2: a member learns the colour long before they
 * read the number, and that only works if the same score is the same colour on
 * the discover card, in the list and in the chat header. So the mapping lives
 * here and no screen decides for itself.
 *
 * The table has three colours and the score has four bands — 90+ is not in it.
 * `forest` was tried there and was wrong: the arc lies over a photograph on a
 * dark scrim, and `forest` is the darkest token in the palette, so the best
 * score drew the faintest ring. 90+ shares `sage`, and the label tells the two
 * apart — "Идеальное совпадение" and "Отличная пара" are different words for
 * the same good news, which is what a shared colour should mean.
 */

export interface CompatBand {
  /** A CSS colour, ready to use — the arc stroke, the badge border, the dot. */
  color: string;
  /** What the band is called in words. */
  labelKey: TranslationKey;
}

export function compatBand(score: number): CompatBand {
  if (score >= 90) return { color: "var(--sage)", labelKey: "compat.perfect" };
  if (score >= 78) return { color: "var(--sage)", labelKey: "compat.great" };
  if (score >= 65) return { color: "var(--honey)", labelKey: "compat.worth" };
  return { color: "var(--stone)", labelKey: "compat.different" };
}
