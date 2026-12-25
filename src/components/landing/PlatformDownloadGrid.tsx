import { Globe2, Monitor, Smartphone, Terminal, CheckCircle2, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { DownloadApkButton } from "@/components/ui/DownloadApkButton";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

interface PlatformDownloadGridProps {
  compact?: boolean;
  className?: string;
}

export function PlatformDownloadGrid({ compact = false, className }: PlatformDownloadGridProps) {
  const cardBase =
    "group flex h-full min-w-0 flex-col justify-between rounded-[22px] border border-border bg-surface-soft p-5 text-left shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-1 hover:border-border-hi hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6";
  const badgeClass =
    "max-w-full shrink-0 whitespace-nowrap rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-bold leading-5 text-ink-secondary border border-border";

  return (
    <div
      role="group"
      aria-label="App downloads"
      className={cn(
        "grid min-w-0 grid-cols-1 items-stretch sm:grid-cols-2 lg:grid-cols-3",
        compact ? "gap-3" : "gap-4 sm:gap-5",
        className,
      )}
    >
      {/* 1. Android Native APK */}
      <DownloadApkButton className={cardBase}>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-green-soft text-green">
              <Smartphone aria-hidden="true" className="size-6" />
            </span>
            <span className={badgeClass} aria-label={`Android version ${SITE.apk.version}`}>
              {SITE.apk.version}
            </span>
          </div>

          <h3 className="mt-4 font-display text-[19px] font-bold text-ink">
            Android APK
          </h3>
          <p className="mt-1.5 min-h-[42px] text-[13.5px] leading-relaxed text-ink-secondary">
            Install the universal APK directly on your phone or tablet without Google Play.
          </p>

          <ul className="mt-4 space-y-1.5 border-t border-divider pt-3 text-xs font-medium text-faint">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="size-3.5 shrink-0 text-green" />
              <span>{SITE.apk.version} · Universal APK · {SITE.apk.size}</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="size-3.5 shrink-0 text-green" />
              <span>Offline habit tracking · No analytics</span>
            </li>
          </ul>
        </div>

        <div className="mt-5 flex min-h-11 items-center justify-between gap-3 rounded-full bg-ink px-4 text-xs font-bold text-surface transition-opacity group-hover:opacity-92">
          <span className="min-w-0 break-words">Download APK</span>
          <ArrowRight aria-hidden="true" className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
        </div>
      </DownloadApkButton>

      {/* 2. Web App (Browser / PWA) */}
      <Link to="/app" className={cardBase}>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-orange-soft text-orange">
              <Globe2 aria-hidden="true" className="size-6" />
            </span>
            <span className={badgeClass} aria-label={`Web app version ${SITE.webVersion}`}>
              v{SITE.webVersion}
            </span>
          </div>

          <h3 className="mt-4 font-display text-[19px] font-bold text-ink">
            Web App
          </h3>
          <p className="mt-1.5 min-h-[42px] text-[13.5px] leading-relaxed text-ink-secondary">
            Open the current version in your browser. Adapts cleanly to mobile or desktop.
          </p>

          <ul className="mt-4 space-y-1.5 border-t border-divider pt-3 text-xs font-medium text-faint">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="size-3.5 shrink-0 text-orange" />
              <span>Installable PWA · Works offline</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="size-3.5 shrink-0 text-orange" />
              <span>Runs in browser at /app</span>
            </li>
          </ul>
        </div>

        <div className="mt-5 flex min-h-11 items-center justify-between gap-3 rounded-full border border-border bg-surface px-4 text-xs font-bold text-ink transition-colors group-hover:bg-canvas">
          <span className="min-w-0 break-words">Open Web App</span>
          <ArrowRight aria-hidden="true" className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
        </div>
      </Link>

      {[
        {
          title: "Windows",
          icon: Monitor,
          tint: "bg-blue-soft text-blue",
          detail: "Install Daily Spark in its own desktop window. Includes the offline WebView2 installer.",
          links: [["Download .exe · x64", SITE.desktop.windowsExe]],
        },
        {
          title: "Linux",
          icon: Terminal,
          tint: "bg-orange-soft text-orange",
          detail: "A standalone desktop app for x86_64 Linux. Choose AppImage or a Debian/Ubuntu package.",
          links: [
            ["Download .AppImage", SITE.desktop.linuxAppImage],
            ["Download .deb", SITE.desktop.linuxDeb],
          ],
        },
        {
          title: "macOS",
          icon: Monitor,
          tint: "bg-surface text-ink border border-border",
          detail: "Drag Daily Spark into Applications. Choose the build that matches your Mac.",
          links: [
            ["Apple Silicon · .dmg", SITE.desktop.macArm],
            ["Intel Mac · .dmg", SITE.desktop.macIntel],
          ],
        },
      ].map(({ title, icon: Icon, tint, detail, links }) => (
        <div key={title} className={cardBase}>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className={cn("grid size-12 shrink-0 place-items-center rounded-[14px]", tint)}>
                <Icon aria-hidden="true" className="size-6" />
              </span>
              <span className={badgeClass} aria-label={`${title} version ${SITE.desktop.version}`}>
                {SITE.desktop.version}
              </span>
            </div>
            <h3 className="mt-4 font-display text-[19px] font-bold text-ink">{title}</h3>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-secondary">{detail}</p>
            <p className="mt-4 text-xs font-medium text-faint">Works offline · Local data · No account</p>
          </div>
          <div className="mt-5 space-y-2 border-t border-divider pt-4">
            {links.map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="flex min-h-10 min-w-0 items-center justify-between gap-3 rounded-full border border-border bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="min-w-0 break-words">{label}</span>
                <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
