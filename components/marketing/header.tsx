import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/marketing/logo";
import { MobileNav } from "@/components/marketing/mobile-nav";
import { NavLinks } from "@/components/marketing/nav-links";
import { ThemeToggle } from "@/components/marketing/theme-toggle";

const NAV_LINKS = [
  { href: "/occasions", label: "Occasions" },
  { href: "/templates", label: "3D reels" },
  { href: "/pricing", label: "Pricing" },
];

/*
 * Near-opaque so vivid 3D reel cards never bleed through while scrolling
 * (e.g. /create step 4). z-40 sits above the sticky reels bar (z-30) and below
 * the mobile drawer (z-50). The hairline keeps the edge clean in both themes
 * without a heavy shadow.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        <Logo className="shrink-0" />

        <nav aria-label="Primary" className="hidden items-center md:flex">
          <NavLinks links={NAV_LINKS} />
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <ButtonLink href="/create" aria-label="Create a wish">
            {/* Only one of these is visible at a time; the other is hidden from
                assistive tech so the link is never announced as
                "Create a wishCreate". */}
            <span aria-hidden="true" className="hidden sm:inline">
              Create a wish
            </span>
            <span aria-hidden="true" className="sm:hidden">
              Create
            </span>
          </ButtonLink>
          <MobileNav links={NAV_LINKS} />
        </div>
      </div>
    </header>
  );
}
