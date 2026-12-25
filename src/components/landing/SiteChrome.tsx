import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Download,
  ShieldCheck,
  Bug,
  Menu,
  X,
  ExternalLink,
  Sun,
  Moon,
  Github,
  GitBranch,
  Package,
} from "lucide-react";
import { SparkMark } from "@/components/brand/Logo";
import { SITE } from "@/lib/site";
import {
  getStoredTheme,
  setStoredTheme,
  normalizeThemeMode,
} from "@/lib/habits/appearance";

const navLnk =
  "whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-semibold text-ink-secondary transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring leading-none inline-flex items-center";

const menuItem =
  "flex min-h-11 items-center justify-between gap-3 rounded-[14px] px-4 py-3 text-[15px] font-semibold text-ink transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const footerLink =
  "inline-flex items-center gap-2 py-1 text-[14px] font-medium text-ink-secondary transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg";

function NewTabIndicator() {
  return (
    <>
      <ExternalLink aria-hidden="true" className="ml-1 inline size-3 shrink-0 opacity-60" />
      <span className="sr-only"> (opens in a new tab)</span>
    </>
  );
}

function focusMainWhenReady() {
  const deadline = performance.now() + 240;
  const attempt = () => {
    const active = document.activeElement as HTMLElement | null;
    const main = document.getElementById("main");
    const activeIsElsewhere =
      !!active &&
      active !== document.body &&
      active !== document.documentElement &&
      active !== main;
    if (activeIsElsewhere) return;
    main?.focus({ preventScroll: true });
    if (performance.now() < deadline) window.setTimeout(attempt, 40);
  };
  requestAnimationFrame(attempt);
}

export function ThemeSelector({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = useState<"light" | "dark">("light");

  useEffect(() => {
    setMode(normalizeThemeMode(getStoredTheme()));
  }, []);

  const toggle = (next: "light" | "dark") => {
    setMode(next);
    setStoredTheme(next);
    window.dispatchEvent(new CustomEvent("dailyspark-theme-change", { detail: next }));
  };

  if (compact) {
    const next = mode === "light" ? "dark" : "light";
    return (
      <button
        type="button"
        onClick={() => toggle(next)}
        aria-label={mode === "light" ? "Switch to dark mode" : "Switch to light mode"}
        className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface-soft text-ink transition-colors hover:bg-surface-muted cursor-pointer"
      >
        {mode === "light" ? (
          <Moon className="size-4" aria-hidden="true" />
        ) : (
          <Sun className="size-4" aria-hidden="true" />
        )}
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="inline-flex items-center rounded-full border border-border bg-surface-soft p-1"
    >
      <button
        type="button"
        onClick={() => toggle("light")}
        aria-pressed={mode === "light"}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
          mode === "light" ? "bg-ink text-surface" : "text-ink-secondary hover:text-ink"
        }`}
      >
        <Sun className="size-3.5" aria-hidden="true" />
        Light
      </button>
      <button
        type="button"
        onClick={() => toggle("dark")}
        aria-pressed={mode === "dark"}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
          mode === "dark" ? "bg-ink text-surface" : "text-ink-secondary hover:text-ink"
        }`}
      >
        <Moon className="size-3.5" aria-hidden="true" />
        Dark
      </button>
    </div>
  );
}

export function SiteHeader({ sticky = true }: { sticky?: boolean } = {}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    restoreFocus.current = false;
    const getItems = () =>
      Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );
    const toggleEl = toggleRef.current;
    getItems()[0]?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        restoreFocus.current = true;
        setMobileMenuOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = getItems();
      if (!items.length) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (restoreFocus.current) toggleEl?.focus({ preventScroll: true });
    };
  }, [mobileMenuOpen]);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header
      className={`${
        sticky ? "sticky top-0" : "relative"
      } z-40 w-full px-3 pt-3 sm:px-5 sm:pt-4`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-surface"
      >
        Skip to content
      </a>

      <div className="mx-auto flex h-[62px] max-w-[1120px] items-center justify-between gap-2 rounded-full border border-border bg-surface px-3 shadow-[var(--shadow-nav)] sm:px-4">
        <Link
          to="/"
          onClick={focusMainWhenReady}
          className="inline-flex min-w-0 items-center gap-2.5 rounded-full py-1 pl-1 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <SparkMark className="size-[30px]" />
          <span className="truncate font-display text-[17px] font-bold tracking-tight text-ink">
            Daily Spark
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
          <Link
            to="/features"
            onClick={focusMainWhenReady}
            className={navLnk}
            activeProps={{ className: "bg-canvas text-ink" }}
          >
            Features
          </Link>
          <Link
            to="/screens"
            onClick={focusMainWhenReady}
            className={navLnk}
            activeProps={{ className: "bg-canvas text-ink" }}
          >
            Screens
          </Link>
          <Link
            to="/download"
            onClick={focusMainWhenReady}
            className={navLnk}
            activeProps={{ className: "bg-canvas text-ink" }}
          >
            Download
          </Link>
          <Link
            to="/docs"
            onClick={focusMainWhenReady}
            className={navLnk}
            activeProps={{ className: "bg-canvas text-ink" }}
          >
            Docs
          </Link>
          <Link
            to="/privacy"
            onClick={focusMainWhenReady}
            className={navLnk}
            activeProps={{ className: "bg-canvas text-ink" }}
          >
            Privacy
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <ThemeSelector compact />
          </div>
          <Link
            to="/app"
            className="hidden sm:inline-flex h-10 items-center justify-center rounded-full border border-border bg-surface-soft px-4 text-[13.5px] font-semibold text-ink transition-colors hover:bg-surface-muted"
          >
            Open App
          </Link>
          <Link
            to="/download"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-ink px-4 text-[13.5px] font-semibold text-surface transition-opacity hover:opacity-90"
          >
            <Download className="size-4" aria-hidden="true" />
            <span>Get App</span>
          </Link>
          <button
            ref={toggleRef}
            type="button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-full border border-border bg-surface-soft text-ink transition-colors hover:bg-surface-muted lg:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={closeMenu}
            className="fixed inset-0 z-[-1] bg-black/25 lg:hidden"
          />
          <div
            ref={menuRef}
            className="mx-auto mt-2 max-h-[calc(100dvh-6rem)] max-w-[1120px] overflow-y-auto rounded-[24px] border border-border bg-surface p-3 shadow-[var(--shadow-nav)] lg:hidden"
          >
            <nav aria-label="Mobile menu" className="flex flex-col gap-1">
              <Link to="/features" onClick={() => { closeMenu(); focusMainWhenReady(); }} className={menuItem} activeProps={{ className: "bg-canvas text-ink" }}>
                Features
              </Link>
              <Link to="/screens" onClick={() => { closeMenu(); focusMainWhenReady(); }} className={menuItem} activeProps={{ className: "bg-canvas text-ink" }}>
                Screens
              </Link>
              <Link to="/download" onClick={() => { closeMenu(); focusMainWhenReady(); }} className={menuItem} activeProps={{ className: "bg-canvas text-ink" }}>
                Download
              </Link>
              <Link to="/docs" onClick={() => { closeMenu(); focusMainWhenReady(); }} className={menuItem} activeProps={{ className: "bg-canvas text-ink" }}>
                Docs
              </Link>
              <Link to="/privacy" onClick={() => { closeMenu(); focusMainWhenReady(); }} className={menuItem} activeProps={{ className: "bg-canvas text-ink" }}>
                Privacy
              </Link>
              <Link to="/app" onClick={() => { closeMenu(); focusMainWhenReady(); }} className={menuItem}>
                Open Web App
              </Link>
              <div className="mt-2 flex items-center justify-between border-t border-divider px-3 pt-3 pb-1">
                <span className="text-xs font-semibold text-faint">Theme</span>
                <ThemeSelector />
              </div>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto max-w-[1120px] px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <SparkMark className="size-[30px]" />
              <span className="font-display text-[19px] font-bold tracking-tight text-ink">
                Daily Spark
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-secondary">
              A calm, 100% offline-first habit and streak tracker. Zero accounts, zero ads, zero telemetry.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-soft px-3 py-1 text-xs font-semibold text-green">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                MIT Licensed &amp; Offline-First
              </span>
              <ThemeSelector />
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-faint">
              Product
            </h2>
            <ul className="space-y-1.5">
              <li><Link to="/" className={footerLink}>Home</Link></li>
              <li><Link to="/features" className={footerLink}>Features</Link></li>
              <li><Link to="/screens" className={footerLink}>Screens</Link></li>
              <li><Link to="/download" className={footerLink}>Download</Link></li>
              <li><Link to="/privacy" className={footerLink}>Privacy</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-faint">
              Resources
            </h2>
            <ul className="space-y-1.5">
              <li><Link to="/docs" className={footerLink}>Docs</Link></li>
              <li><Link to="/faq" className={footerLink}>FAQ</Link></li>
              <li><Link to="/backup-restore" className={footerLink}>Backup &amp; Restore</Link></li>
              <li><Link to="/security" className={footerLink}>Security</Link></li>
              <li>
                <a href={SITE.repo} target="_blank" rel="noreferrer" className={footerLink}>
                  <Github className="size-4" aria-hidden="true" />
                  GitHub <NewTabIndicator />
                </a>
              </li>
              <li>
                <a href={SITE.gitlab.repo} target="_blank" rel="noreferrer" className={footerLink}>
                  <GitBranch className="size-4" aria-hidden="true" />
                  GitLab <NewTabIndicator />
                </a>
              </li>
              <li>
                <a href={SITE.fdroid.url} target="_blank" rel="noreferrer" className={footerLink}>
                  <Package className="size-4" aria-hidden="true" />
                  F-Droid <NewTabIndicator />
                </a>
              </li>
              <li>
                <a href={SITE.issues} target="_blank" rel="noreferrer" className={footerLink}>
                  <Bug className="size-4" aria-hidden="true" />
                  Report Issue <NewTabIndicator />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-divider pt-6 text-xs text-faint">
          <p>© {new Date().getFullYear()} Daily Spark · {SITE.apk.version}</p>
          <div className="flex items-center gap-4">
            <Link to="/license" className="hover:text-ink transition-colors">License</Link>
            <Link to="/terms" className="hover:text-ink transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
