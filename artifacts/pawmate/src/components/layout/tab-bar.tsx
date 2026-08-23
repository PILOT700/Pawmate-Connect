import { Link, useLocation } from "wouter";
import { Compass, Heart, MessageCircle, User } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useT, type TranslationKey } from "@/lib/i18n";

/**
 * The four places a signed-in member goes (§2.6).
 *
 * Phones only. On a wide screen the navbar already carries these and a second
 * copy pinned to the bottom would be two answers to the same question; below
 * `md` the navbar collapses into a hamburger, and a thumb should not have to
 * open a menu to change screens.
 *
 * The labels are the same dictionary keys the navbar uses, so a destination
 * cannot end up with one name at the top of the screen and another at the
 * bottom — §2.7 asks for one name along the whole path.
 */

const TABS: { href: string; icon: typeof Compass; label: TranslationKey; match: (path: string) => boolean }[] = [
  { href: "/discover", icon: Compass, label: "nav.discover", match: (p) => p.startsWith("/discover") },
  { href: "/liked", icon: Heart, label: "nav.liked", match: (p) => p.startsWith("/liked") },
  { href: "/messages", icon: MessageCircle, label: "nav.messages", match: (p) => p.startsWith("/messages") },
  { href: "/profile/me", icon: User, label: "nav.myProfile", match: (p) => p.startsWith("/profile") },
];

/**
 * The bar is fixed, so it floats over whatever is at the bottom of the page —
 * the footer's links were landing underneath it. The spacer below reserves the
 * same height in normal flow, and both read it from here so they cannot drift
 * apart when the bar's padding changes.
 */
const BAR_HEIGHT = 62;

export function TabBar() {
  const t = useT();
  const { user } = useAuth();
  const [location] = useLocation();

  // Every destination here needs an account; showing them signed out would be
  // four links to the sign-in page.
  if (!user) return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="md:hidden"
        style={{ height: `calc(${BAR_HEIGHT}px + env(safe-area-inset-bottom))` }}
      />

    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex"
      style={{
        height: `calc(${BAR_HEIGHT}px + env(safe-area-inset-bottom))`,
        background: "var(--cream)",
        borderTop: "1px solid var(--line)",
        // Above the home indicator on a phone, flush to the edge without one.
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
      aria-label={t("nav.tabBar")}
      data-testid="tab-bar"
    >
      {TABS.map(({ href, icon: Icon, label, match }) => {
        const active = match(location);

        return (
          <Link
            key={href}
            href={href}
            className="flex-1 flex flex-col items-center gap-1 pt-2.5 pb-2"
            style={{ color: active ? "var(--forest)" : "var(--stone)" }}
            aria-current={active ? "page" : undefined}
            data-testid={`tab-${href.split("/")[1]}`}
          >
            <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.8} />
            <span className="text-[10px]" style={{ fontWeight: active ? 700 : 400 }}>
              {t(label)}
            </span>
            {/*
             * The dot marks the active tab a second time, after colour and
             * weight. Colour alone would leave the state invisible to anyone
             * who cannot separate forest from stone.
             */}
            <span
              aria-hidden="true"
              style={{
                width: 4,
                height: 4,
                borderRadius: "var(--radius-pill)",
                background: active ? "var(--honey)" : "transparent",
              }}
            />
          </Link>
        );
      })}
    </nav>
    </>
  );
}
