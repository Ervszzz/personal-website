import { useState, useEffect, useRef } from "react";
import ThemeToggle from "./ThemeToggle";
import { container } from "./ui";
import { homeLink, type Route } from "../lib/route";

const NAV_ITEMS = [
  { id: "featured-work", label: "Work" },
  { id: "projects", label: "Projects" },
  { id: "blog", label: "Blog" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

// Sections without their own nav link count as the one next to them
const SECTION_TO_NAV: Record<string, string> = { experience: "featured-work", testimonials: "about" };

const Header = ({ route }: { route: Route }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const menuButton = useRef<HTMLButtonElement>(null);

  // Escape closes the mobile menu and puts focus back on its button
  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setIsMenuOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen]);

  useEffect(() => {
    // Off the home page, only "Blog" can be the current section
    if (route.page !== "home") {
      setActiveSection("blog");
      return;
    }

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;
      let current = "";
      document.querySelectorAll<HTMLElement>("main > section[id]").forEach((el) => {
        if (scrollPosition >= el.offsetTop) current = SECTION_TO_NAV[el.id] ?? el.id;
      });
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [route.page]);

  const linkClass = (id: string) =>
    `transition-colors ${activeSection === id ? "text-ink underline decoration-accent decoration-2 underline-offset-8" : "text-muted hover:text-ink"}`;

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className={`${container} flex h-16 items-center justify-between gap-6`}>
        <a href={homeLink("home")} className="font-semibold tracking-tight text-ink">
          Ervin Fernandez
        </a>

        <nav className="hidden md:flex items-center gap-7" aria-label="Main">
          {NAV_ITEMS.map(({ id, label }) => (
            <a key={id} href={homeLink(id)} aria-current={activeSection === id ? "true" : undefined} className={linkClass(id)}>
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            ref={menuButton}
            className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-md border border-line text-ink"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <nav id="mobile-nav" aria-label="Main" className="md:hidden border-t border-line bg-bg">
          <div className={`${container} flex flex-col py-3`}>
            {NAV_ITEMS.map(({ id, label }) => (
              <a
                key={id}
                href={homeLink(id)}
                onClick={() => setIsMenuOpen(false)}
                aria-current={activeSection === id ? "true" : undefined}
                className={`py-3 ${linkClass(id)}`}
              >
                {label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};

export default Header;
