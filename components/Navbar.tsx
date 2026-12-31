"use client";
import Link from "@/components/AppLink";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  Menu, X, Search,
  Globe2, BarChart3, Heart, Vote, Flag,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { AccountButton } from "@/components/effects/AccountButton";
import { SearchPaletteLauncher } from "@/components/SearchPaletteLauncher";
import { BrandMark } from "@/components/BrandMark";
import { DEFAULT_LOCALE } from "@/lib/i18n";

const IS_EN = DEFAULT_LOCALE === "en";

interface NavItem {
  label: string;
  href: string;
  matchPrefix?: string;
  /** Pills are shrink-0 + nowrap, so the bar cannot absorb a 6th one at lg
   *  without pushing into the logo. The lowest-priority pill waits for xl. */
  xlOnly?: boolean;
}

interface MenuGroup {
  title: string;
  items: NavItem[];
}

// Desktop top bar — compact pills, short labels to save space
const NAV_PRIMARY_FR: NavItem[] = [
  { label: "Villes",     href: "/villes", matchPrefix: "/villes" },
  { label: "Top",        href: "/classements", matchPrefix: "/classements" },
  { label: "Guides",     href: "/guides", matchPrefix: "/guides" },
  { label: "VS",         href: "/comparer", matchPrefix: "/comparer" },
  { label: "Politique",  href: "/orientation-politique", matchPrefix: "/orientation-politique" },
  { label: "Red Flags",  href: "/red-flags", matchPrefix: "/red-flags", xlOnly: true },
];
const NAV_PRIMARY_EN: NavItem[] = [
  { label: "Cities",  href: "/cities", matchPrefix: "/cities" },
  { label: "Top",     href: "/rankings", matchPrefix: "/rankings" },
  { label: "VS",      href: "/compare", matchPrefix: "/compare" },
  { label: "Guides",  href: "/guides", matchPrefix: "/guides" },
];

// Desktop burger — full mega-menu, 4 grouped columns
const MENU_GROUPS_FR: MenuGroup[] = [
  {
    title: "Explorer",
    items: [
      { label: "Toutes les villes", href: "/villes" },
      { label: "Carte interactive",  href: "/carte" },
      { label: "Par région",         href: "/regions" },
      { label: "Par département",    href: "/departements" },
      { label: "Leaderboard",        href: "/leaderboard" },
      { label: "Parcs & espaces verts", href: "/parcs" },
      { label: "Vacances",           href: "/vacances" },
    ],
  },
  {
    title: "Outils",
    items: [
      { label: "City Match",            href: "/city-match" },
      { label: "Pour qui ?",            href: "/pour-qui" },
      { label: "Parent solo",           href: "/parent-solo" },
      { label: "Classement sur-mesure", href: "/palmares/personnaliser" },
      { label: "Présidentielle 2027",   href: "/presidentielle-2027" },
      { label: "Orientation politique", href: "/orientation-politique" },
      { label: "Comparer villes",       href: "/comparer" },
      { label: "Classements",           href: "/classements" },
      { label: "Synthèse",              href: "/synthese" },
      { label: "Red Flag Radar",        href: "/red-flags" },
    ],
  },
  {
    title: "Contenu",
    items: [
      { label: "Actualités",        href: "/actualites" },
      { label: "Vidéos",            href: "/videos" },
      { label: "Guides pratiques",  href: "/guides" },
      { label: "Cadre de vie",      href: "/cadre-de-vie" },
      { label: "Glossaire",         href: "/glossaire" },
      { label: "Méthodologie",      href: "/methode" },
      { label: "Données & Sources", href: "/donnees" },
    ],
  },
  {
    title: "À propos",
    items: [
      { label: "Notre mission", href: "/about" },
      { label: "FAQ",           href: "/faq" },
      { label: "Contact",       href: "/contact" },
      { label: "Favoris",       href: "/favoris" },
      { label: "Sommaire",      href: "/sommaire" },
    ],
  },
];
const MENU_GROUPS_EN: MenuGroup[] = [
  {
    title: "Explore",
    items: [
      { label: "All cities",  href: "/cities" },
      { label: "Map",         href: "/map" },
      { label: "Regions",     href: "/regions" },
      { label: "Departments", href: "/departments" },
      { label: "Leaderboard", href: "/leaderboard" },
      { label: "Parks",       href: "/parks" },
    ],
  },
  {
    title: "Tools",
    items: [
      { label: "City Match",            href: "/city-match" },
      { label: "Compare",         href: "/compare" },
      { label: "Rankings",        href: "/rankings" },
      { label: "For who",         href: "/for-who" },
      { label: "Single parent",   href: "/single-parent" },
      { label: "Niche rankings",  href: "/niche-rankings" },
      { label: "Red flags",       href: "/red-flags" },
      { label: "Vacations",       href: "/vacations" },
    ],
  },
  {
    title: "Guides",
    items: [
      { label: "Guides",           href: "/guides" },
      { label: "Cheapest cities",  href: "/cheapest-cities" },
      { label: "Best value",       href: "/best-value-cities" },
      { label: "Search",           href: "/search" },
      { label: "Methodology",      href: "/methodology" },
    ],
  },
  {
    title: "About",
    items: [
      { label: "About",   href: "/about" },
      { label: "FAQ",     href: "/faq" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

// Mobile slide-up drawer — all sections as pill chips
const NAV_ALL_FR: NavItem[] = [
  { label: "Toutes les villes", href: "/villes", matchPrefix: "/villes" },
  { label: "Carte",             href: "/carte", matchPrefix: "/carte" },
  { label: "Régions",           href: "/regions", matchPrefix: "/regions" },
  { label: "Départements",      href: "/departements", matchPrefix: "/departements" },
  { label: "Classements",       href: "/classements", matchPrefix: "/classements" },
  { label: "Leaderboard",       href: "/leaderboard", matchPrefix: "/leaderboard" },
  { label: "Parcs",             href: "/parcs", matchPrefix: "/parcs" },
  { label: "Comparer",          href: "/comparer", matchPrefix: "/comparer" },
  { label: "City Match",            href: "/city-match", matchPrefix: "/city-match" },
  { label: "Pour qui ?",            href: "/pour-qui", matchPrefix: "/pour-qui" },
  { label: "Classement sur-mesure", href: "/palmares/personnaliser", matchPrefix: "/palmares" },
  { label: "Présidentielle 2027",   href: "/presidentielle-2027", matchPrefix: "/presidentielle-2027" },
  { label: "Orientation politique", href: "/orientation-politique", matchPrefix: "/orientation-politique" },
  { label: "Red Flag Radar",    href: "/red-flags", matchPrefix: "/red-flags" },
  { label: "Synthèse",          href: "/synthese", matchPrefix: "/synthese" },
  { label: "Guides",            href: "/guides", matchPrefix: "/guides" },
  { label: "Vacances",          href: "/vacances", matchPrefix: "/vacances" },
  { label: "Cadre de vie",      href: "/cadre-de-vie", matchPrefix: "/cadre-de-vie" },
  { label: "Favoris",           href: "/favoris", matchPrefix: "/favoris" },
  { label: "FAQ",               href: "/faq", matchPrefix: "/faq" },
  { label: "Contact",           href: "/contact", matchPrefix: "/contact" },
];
const NAV_ALL_EN: NavItem[] = [
  { label: "Cities",          href: "/cities", matchPrefix: "/cities" },
  { label: "Rankings",        href: "/rankings", matchPrefix: "/rankings" },
  { label: "Compare",         href: "/compare", matchPrefix: "/compare" },
  { label: "Guides",          href: "/guides", matchPrefix: "/guides" },
  { label: "Map",             href: "/map", matchPrefix: "/map" },
  { label: "Regions",         href: "/regions", matchPrefix: "/regions" },
  { label: "Departments",     href: "/departments", matchPrefix: "/departments" },
  { label: "Parks",           href: "/parks", matchPrefix: "/parks" },
  { label: "City Match",            href: "/city-match", matchPrefix: "/city-match" },
  { label: "For who",         href: "/for-who", matchPrefix: "/for-who" },
  { label: "Niche rankings",  href: "/niche-rankings", matchPrefix: "/niche-rankings" },
  { label: "Red flags",       href: "/red-flags", matchPrefix: "/red-flags" },
  { label: "Vacations",       href: "/vacations", matchPrefix: "/vacations" },
  { label: "Cheapest cities", href: "/cheapest-cities", matchPrefix: "/cheapest-cities" },
  { label: "Search",          href: "/search", matchPrefix: "/search" },
  { label: "About",           href: "/about", matchPrefix: "/about" },
  { label: "FAQ",             href: "/faq", matchPrefix: "/faq" },
  { label: "Contact",         href: "/contact", matchPrefix: "/contact" },
];

// Mobile bottom tab bar — 4 highest-intent + Menu (City Match retiré à la demande du propriétaire, 2026-10-22)
interface BottomTab {
  label: string;
  href: string;
  icon: LucideIcon;
  matchPrefix: string;
}
const BOTTOM_TABS_FR: BottomTab[] = [
  { label: "Villes",  href: "/villes",      icon: Globe2,    matchPrefix: "/villes" },
  { label: "Top",     href: "/classements", icon: BarChart3, matchPrefix: "/classements" },
  { label: "Red Flags", href: "/red-flags",  icon: Flag,      matchPrefix: "/red-flags" },
  { label: "Politique", href: "/orientation-politique", icon: Vote, matchPrefix: "/orientation-politique" },
];
const BOTTOM_TABS_EN: BottomTab[] = [
  { label: "Cities",   href: "/cities",   icon: Globe2,    matchPrefix: "/cities" },
  { label: "Rankings", href: "/rankings", icon: BarChart3, matchPrefix: "/rankings" },
  { label: "Red flags", href: "/red-flags", icon: Flag,     matchPrefix: "/red-flags" },
  { label: "Politics", href: "/political-leaning", icon: Vote, matchPrefix: "/political-leaning" },
];

const NAV_PRIMARY = IS_EN ? NAV_PRIMARY_EN : NAV_PRIMARY_FR;
const MENU_GROUPS = IS_EN ? MENU_GROUPS_EN : MENU_GROUPS_FR;
// One colour panel per mega-menu column (section bands of the « Couleurs » identity).
const MENU_TINTS = [
  { panel: "bg-[var(--band-indigo)]", badge: "bg-[#4F46E5]" },
  { panel: "bg-[var(--band-pink)]", badge: "bg-[#DB2777]" },
  { panel: "bg-[var(--band-sky)]", badge: "bg-[#2563EB]" },
  { panel: "bg-[var(--band-aqua)]", badge: "bg-[#0E7490]" },
] as const;
const NAV_ALL = IS_EN ? NAV_ALL_EN : NAV_ALL_FR;
const BOTTOM_TABS = IS_EN ? BOTTOM_TABS_EN : BOTTOM_TABS_FR;

function isActivePath(matchPrefix: string | undefined, pathname: string): boolean {
  if (!matchPrefix) return false;
  if (matchPrefix === "/") return pathname === "/";
  return pathname === matchPrefix || pathname.startsWith(matchPrefix + "/");
}

function isActive(item: NavItem, pathname: string): boolean {
  return isActivePath(item.matchPrefix, pathname);
}

function openSearchPalette() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("meilleurville:open-search"));
}

function SearchTrigger({ variant }: { variant: "bar" | "desktop" }) {
  const [isMac] = useState(() =>
    typeof navigator !== "undefined" && /Mac|iPad|iPhone/.test(navigator.platform)
  );
  const placeholder = IS_EN ? "Search a city…" : "Rechercher une ville…";
  // The accessible name must contain the visible label (WCAG 2.5.3 "label in
  // name"): a voice-control user says what they see. "Ouvrir la recherche"
  // matched neither "Rechercher une ville…" nor "Chercher…".
  const barLabel = IS_EN ? "Search a city" : "Rechercher une ville";
  const desktopLabel = IS_EN ? "Search a city" : "Chercher une ville";

  if (variant === "bar") {
    return (
      <button
        type="button"
        onClick={openSearchPalette}
        aria-label={barLabel}
        className="flex w-full items-center gap-2 rounded-full border border-[var(--border)] bg-white/70 backdrop-blur px-3.5 py-2 text-sm text-[var(--text-tertiary)] transition-colors hover:border-[var(--accent)]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        <Search className="h-4 w-4 flex-shrink-0" />
        <span className="truncate">{placeholder}</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={openSearchPalette}
      aria-label={desktopLabel}
      className="group inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white/60 backdrop-blur px-3 py-1.5 text-xs text-[var(--text-tertiary)] transition-all hover:border-[var(--accent)]/40 hover:bg-white hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
    >
      <Search className="h-3.5 w-3.5" />
      <span>{IS_EN ? "Search…" : "Chercher…"}</span>
      <kbd className="ml-1 hidden xl:inline-flex items-center gap-0.5 rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-tertiary)] group-hover:text-[var(--text-secondary)]">
        {isMac ? "⌘" : "Ctrl"}
        <span>K</span>
      </kbd>
    </button>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);        // mobile drawer
  const [menuOpen, setMenuOpen] = useState(false); // desktop mega-menu
  const [scrolled, setScrolled] = useState(false);
  // Phone / tablet: the top bar slides away while reading down and comes back
  // on the first scroll up. With the bottom tab bar and a sticky sub-nav, a
  // permanent top bar left too little of the screen for the content.
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 32);
      if (window.innerWidth >= 1024 || y < 120) setHidden(false);
      else if (y > lastY + 8) setHidden(true);
      else if (y < lastY - 8) setHidden(false);
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Sticky sub-navs read --nav-h (app/globals.css) to sit right under the bar,
  // or at the very top while it is hidden.
  const navHidden = hidden && !open;
  useEffect(() => {
    const root = document.documentElement;
    if (navHidden) root.dataset.navHidden = "";
    else delete root.dataset.navHidden;
  }, [navHidden]);

  // Lock body scroll while mobile drawer is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  // Click outside or Escape closes the desktop mega-menu
  useEffect(() => {
    if (!menuOpen) return;
    function onDown(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // Close mega-menu on route change
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  return (
    <>
      <SearchPaletteLauncher />

      {/* ── Top bar ──────────────────────────────────────────────── */}
      <nav
        ref={navRef}
        className={cn(
          "nav-rule sticky top-0 z-50 transition-[background-color,box-shadow,transform] duration-300",
          navHidden && "max-lg:-translate-y-full",
          scrolled
            ? "nav-couleurs-scrolled border-b border-[#C7C2F5]/70 backdrop-blur-2xl shadow-[0_8px_32px_-12px_rgba(79,70,229,0.28)]"
            : "nav-couleurs border-b border-[#C7C2F5]/40 backdrop-blur-md"
        )}
      >
        <div
          className={cn(
            "mx-auto flex max-w-7xl items-center gap-3 px-4 sm:px-6 transition-[height] duration-300",
            scrolled ? "h-12 lg:h-14" : "h-14 lg:h-16"
          )}
        >
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
            <BrandMark className="h-8 w-8 rounded-[22%] shadow-lg shadow-[var(--accent)]/30 group-hover:shadow-[var(--accent)]/50 transition-shadow" />
            <span className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
              {IS_EN ? (
                <>Best<span className="gradient-text">CitiesInFrance</span></>
              ) : (
                <>MaVille<span className="gradient-text">Idéale</span></>
              )}
            </span>
          </Link>

          {/* Desktop: compact primary pills */}
          <div className="hidden lg:flex items-center gap-0.5 flex-1 justify-center min-w-0">
            {NAV_PRIMARY.map((link) => {
              const active = isActive(link, pathname);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    // Text only, like the legend of a survey map: the emoji in front of
                    // every pill was the most template-looking thing on every page.
                    "relative flex shrink-0 items-center rounded-md px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]",
                    link.xlOnly && "hidden xl:flex",
                    active
                      ? "bg-white/70 text-[var(--accent)] shadow-sm after:absolute after:inset-x-3 after:-bottom-px after:h-[3px] after:rounded-full after:[background:linear-gradient(90deg,#4F46E5,#DB2777)]"
                      : "text-[var(--text-secondary)] hover:bg-white/60 hover:text-[var(--accent)]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Mobile / tablet: full-width search pill */}
          <div className="lg:hidden flex-1 min-w-0">
            <SearchTrigger variant="bar" />
          </div>

          {/* Desktop right cluster — search · account · quiz · burger */}
          <div className="hidden lg:flex items-center gap-1.5 flex-shrink-0">
            <SearchTrigger variant="desktop" />
            <AccountButton />
            <Link href="/city-match">
              <Button size="md" className="btn-couleurs gap-1.5 !rounded-full px-3 lg:px-4 border-0">
                <Heart className="h-4 w-4 fill-current" />
                <span>City Match</span>
              </Button>
            </Link>
            {/* Burger — opens full mega-menu */}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={IS_EN ? "All sections" : "Toutes les sections"}
              aria-expanded={menuOpen}
              aria-controls="desktop-mega-menu"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border-2 px-3 py-1.5 text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]",
                menuOpen
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--accent)] bg-white/80 text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
              )}
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              <span>Menu</span>
            </button>
          </div>
        </div>

        {/* ── Desktop mega-menu dropdown ──────────────────────────── */}
        <div
          id="desktop-mega-menu"
          // inert removes the ~24 hidden links from tab order + a11y tree;
          // opacity/pointer-events alone leave them keyboard-focusable.
          inert={!menuOpen || undefined}
          className={cn(
            "hidden lg:block absolute left-0 right-0 top-full border-b border-[#C7C2F5]/70 bg-[var(--bg-canvas)] shadow-[0_16px_48px_-8px_rgba(79,70,229,0.28)] transition-[opacity,transform] duration-200 origin-top",
            menuOpen
              ? "opacity-100 scale-y-100 pointer-events-auto"
              : "opacity-0 scale-y-95 pointer-events-none"
          )}
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 grid grid-cols-4 gap-4">
            {MENU_GROUPS.map((group, gi) => (
              <div key={group.title} className={cn("rounded-2xl p-4", MENU_TINTS[gi % MENU_TINTS.length].panel)}>
                {/* p, not h4 — nav group labels would otherwise precede the page h1 in the document outline.
                    Each column sits on its own colour panel, lettered A-D. */}
                <p className="mb-3 flex items-center gap-2 border-b border-white/70 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                  <span aria-hidden className={cn("inline-flex h-5 w-5 items-center justify-center rounded-md font-mono text-[10px] font-bold leading-none text-white", MENU_TINTS[gi % MENU_TINTS.length].badge)}>
                    {String.fromCharCode(65 + gi)}
                  </span>
                  {group.title}
                </p>
                <ul className="space-y-0.5">
                  {group.items.map(({ label, href }) => {
                    const active = isActivePath(href, pathname);
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          onClick={() => setMenuOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center rounded-sm border-l-2 px-2.5 py-1.5 text-sm font-medium transition-colors",
                            active
                              ? "border-[var(--accent)] bg-white text-[var(--accent)]"
                              : "border-transparent text-[var(--text-secondary)] hover:border-[var(--accent)]/50 hover:bg-white/70 hover:text-[var(--text-primary)]"
                          )}
                        >
                          {label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          {/* Bottom CTA strip */}
          <div className="[background:var(--band-bold)]">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex items-center justify-between">
              <p className="text-sm font-medium text-white">
                {IS_EN
                  ? "Not sure where to start? Try City Match."
                  : "Pas sûr(e) par où commencer ? Essayez City Match."}
              </p>
              <Link href="/city-match" onClick={() => setMenuOpen(false)}>
                <Button size="sm" className="gap-1.5 !rounded-full border-0 !bg-none !bg-white !text-[#4338CA] shadow-md hover:!bg-[#F5F3FF]">
                  <Heart className="h-3.5 w-3.5 fill-current" />
                  {IS_EN ? "Find my city" : "Trouver ma ville"}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Mobile / tablet bottom tab bar ───────────────────────── */}
      <nav
        aria-label={IS_EN ? "Primary" : "Navigation principale"}
        className="nav-couleurs-scrolled lg:hidden fixed inset-x-0 bottom-0 z-50 border-t border-[#C7C2F5]/70 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-14px_rgba(79,70,229,0.35)]"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {BOTTOM_TABS.map((tab) => {
            const active = isActivePath(tab.matchPrefix, pathname);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 text-[11px] leading-tight font-medium transition-colors",
                  active ? "text-[var(--accent)] font-semibold" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                <span className={cn("flex h-7 w-9 items-center justify-center rounded-full transition-colors", active && "bg-white shadow-sm")}>
                  <Icon className="h-5 w-5 shrink-0" strokeWidth={active ? 2.4 : 2} />
                </span>
                <span className="w-full truncate text-center">{tab.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={IS_EN ? "Open menu" : "Ouvrir le menu"}
            aria-expanded={open}
            className="flex min-h-14 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 text-[11px] leading-tight font-bold text-[var(--accent)]"
          >
            <span className="btn-couleurs flex h-7 w-9 items-center justify-center rounded-full text-white">
              <Menu className="h-[18px] w-[18px] shrink-0" strokeWidth={2.5} />
            </span>
            Menu
          </button>
        </div>
      </nav>

      {/* ── Mobile drawer backdrop ────────────────────────────────── */}
      {open && (
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={IS_EN ? "Close menu" : "Fermer le menu"}
          tabIndex={-1}
          className="lg:hidden fixed inset-0 z-[54] bg-black/40 backdrop-blur-[2px]"
        />
      )}

      {/* ── Mobile slide-up drawer ────────────────────────────────── */}
      <div
        id="mobile-menu"
        // inert: the closed drawer's ~20 links must not stay keyboard-focusable
        inert={!open || undefined}
        className={cn(
          "nav-rule lg:hidden fixed inset-x-0 bottom-0 z-[55] overflow-hidden rounded-t-3xl border-t border-[#C7C2F5] bg-[linear-gradient(180deg,#EEECFF_0%,#FFFFFF_45%)] transition-transform duration-300 ease-out",
          open ? "translate-y-0" : "translate-y-full pointer-events-none"
        )}
      >
        <div className="px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] max-h-[80vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <span className="mx-auto h-1 w-10 rounded-full bg-[var(--border)]" aria-hidden />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={IS_EN ? "Close menu" : "Fermer le menu"}
              className="absolute right-4 rounded-full p-1.5 text-[var(--text-tertiary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mb-3">
            {NAV_ALL.map((link) => {
              const active = isActive(link, pathname);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center rounded-full border px-3.5 py-2 text-sm font-medium transition-colors active:scale-[0.97]",
                    active
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[#D9D5FB] bg-white text-[var(--text-secondary)] hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
          <div className="pt-3 border-t border-[var(--border)]">
            <Link href="/city-match" onClick={() => setOpen(false)}>
              <Button size="md" className="btn-couleurs w-full justify-center gap-2 !rounded-full border-0">
                <Heart className="h-4 w-4 fill-current" />
                {IS_EN ? "City Match — Find my city" : "City Match — Trouvez ma ville"}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
