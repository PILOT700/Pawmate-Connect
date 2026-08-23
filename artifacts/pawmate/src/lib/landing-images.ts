/**
 * Every photograph on the landing page, in one place.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *  REPLACING THE PHOTOS
 * ─────────────────────────────────────────────────────────────────────────────
 *  Drop a file into `public/landing/` under the name below and it is live —
 *  no code changes, no rebuild of anything but the app itself. Names are fixed
 *  precisely so a 4K photograph can replace a placeholder by overwriting it.
 *
 *  Change a path below and the page follows. The files in place now:
 *
 *    hero-1200/2000/3200.webp     the landing photograph
 *    member-1..4-400/800.webp     the four illustrative members
 *    voice-1..3.webp              112px — they are drawn at 28
 *
 *  Sized to what the page actually draws, measured rather than guessed. The
 *  originals were 896×1280 and 1024×1024 PNGs weighing 1.3–1.6 MB each: the
 *  testimonial avatars alone shipped 4 MB to fill three 28px circles.
 *
 *  WebP with no JPEG beside it. Every browser that can run this app reads it —
 *  Safari has since 14 — and a second copy of every picture to serve a browser
 *  nobody has costs more than it saves.
 *
 *  The masters are not in the repository. When a photograph changes, run
 *  `node scripts/build-landing-images.mjs <masters-dir>` and commit what it
 *  writes; the widths and quality live in that script.
 *
 *  These paths once named files that were never committed — profile_1..4.jpg,
 *  PawMate_community_summer.jpg and match.png — so six pictures on the landing
 *  page 404'd in production. The names below are the files that actually exist.
 *
 *  Two slots that had no picture of their own now have none on the page either,
 *  rather than a borrowed one: the community panel showed a copy of Sophie's
 *  photograph, and the match card showed Olivia's. If real art arrives for
 *  either, add the file and put its entry back.
 *
 *  Any format the browser reads works — .jpg and .webp too. If the extension
 *  changes, this file is the single place to say so.
 *
 *  `alt` is not decoration: it is what someone using a screen reader hears, and
 *  what shows if the file is missing. Update it with the picture.
 *
 *  It is a dictionary key rather than a sentence, because a Russian reader
 *  should not be read English. The empty string is the exception and means
 *  what it means in HTML: this picture carries nothing a reader needs.
 */
import type { TranslationKey } from "@/lib/i18n";

export interface LandingImage {
  src: string;
  alt: TranslationKey | "";
  /**
   * Optional wider versions of the same photograph. The browser picks one from
   * its own screen and connection, so a phone is not made to download a
   * picture built for a 5K display.
   */
  srcSet?: string;
  /** How wide the picture is drawn, so the browser can choose before layout. */
  sizes?: string;
}

const DIR = "/landing";

export const heroImage: LandingImage = {
  // The 1200 is the fallback for anything that ignores srcSet.
  src: `${DIR}/hero-1200.webp`,
  srcSet: [
    `${DIR}/hero-1200.webp 1200w`,
    `${DIR}/hero-2000.webp 2000w`,
    `${DIR}/hero-3200.webp 3200w`,
  ].join(", "),
  // Beside the text on a wide screen, full width once the two stack.
  sizes: "(min-width: 1024px) 58vw, 100vw",
  alt: "landing.heroAlt",
};

/**
 * Two widths per member. The grid is two columns on a phone and four from `lg`,
 * so a card is roughly half the viewport until 1024px and a quarter after —
 * which is what `sizes` says, and what lets the browser fetch 400w instead of
 * 800w on an ordinary laptop.
 */
function member(n: number): Pick<LandingImage, "src" | "srcSet" | "sizes"> {
  return {
    src: `${DIR}/member-${n}-400.webp`,
    srcSet: `${DIR}/member-${n}-400.webp 400w, ${DIR}/member-${n}-800.webp 800w`,
    sizes: "(min-width: 1024px) 25vw, 50vw",
  };
}

export interface LandingMember extends LandingImage {
  name: TranslationKey;
  age: number;
  role: TranslationKey;
  distanceKm: number;
}

/**
 * Illustrative members. These are not accounts that exist.
 *
 * The photographs are of the pets alone — nobody is pictured — so `alt` says
 * that rather than promising a face. The breeds are what is actually in the
 * frame: the old text called Sophie's collie a spaniel and James's Siamese cat
 * a dachshund.
 */
export const members: LandingMember[] = [
  { name: "landing.nameOlivia", age: 48, role: "landing.roleTeacher", distanceKm: 2, ...member(1), alt: "landing.oliviaAlt" },
  { name: "landing.nameDavid", age: 52, role: "landing.roleArchitect", distanceKm: 5, ...member(2), alt: "landing.davidAlt" },
  { name: "landing.nameSophie", age: 50, role: "landing.roleMarketing", distanceKm: 3, ...member(3), alt: "landing.sophieAlt" },
  { name: "landing.nameJames", age: 54, role: "landing.roleEntrepreneur", distanceKm: 4, ...member(4), alt: "landing.jamesAlt" },
];

export interface LandingVoice extends LandingImage {
  quote: TranslationKey;
  who: TranslationKey;
}

/**
 * Illustrative testimonials. Nobody has said these things.
 *
 * Keys rather than sentences, and the types say so: an English quote written
 * here would not compile. The names are transliterated rather than replaced,
 * following `home.matchSubtitle`, where Olivia is Оливия — these are invented
 * people, but they are still the same invented people in both languages.
 */
export const voices: LandingVoice[] = [
  {
    quote: "landing.voice1",
    who: "landing.voice1Who",
    src: `${DIR}/voice-1.webp`,
    alt: "",
  },
  {
    quote: "landing.voice2",
    who: "landing.voice2Who",
    src: `${DIR}/voice-2.webp`,
    alt: "",
  },
  {
    quote: "landing.voice3",
    who: "landing.voice3Who",
    src: `${DIR}/voice-3.webp`,
    alt: "",
  },
];
