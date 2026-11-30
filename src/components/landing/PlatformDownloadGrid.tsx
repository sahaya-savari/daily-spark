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
    "group flex h-full min-w-0 flex-col justify-between rounded-2xl border border-white/10 bg-[#111318] p-5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_20px_40px_-20px_rgba(0,0,0,0.7)] transition-all duration-200 hover:-translate-y-1 hover:border-ember/40 hover:bg-[#171A21] hover:shadow-[0_24px_48px_-20px_rgba(0,0,0,0.8),0_0_24px_-8px_var(--ember-glow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember sm:p-6";
  const iconClass = "grid size-12 shrink-0 place-items-center rounded-xl border border-ember/25 bg-ember/10 text-ember";
  const badgeClass = "max-w-full shrink-0 whitespace-nowrap rounded-full border border-ember/30 bg-ember/10 px-2.5 py-1 font-mono text-[11px] font-semibold leading-5 text-ember";

  return (
    <div
      role="group"
      aria-label="App downloads"
      className={cn(
        "grid min-w-0 grid-cols-1 items-stretch sm:grid-cols-2 lg:grid-cols-3",
        compact ? "gap-3" : "gap-4 sm:gap-5",
        className
      )}
    >
      {/* 1. Android Native APK */}
      <DownloadApkButton className={cardBase}>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className={iconClass}>
              <Smartphone aria-hidden="true" className="size-6" />
            </span>
            <span className={badgeClass} aria-label={`Android version ${SITE.apk.version}`}>
              {SITE.apk.version}
            </span>
          </div>

          <h3 className="mt-4 font-display text-[20px] font-bold text-foreground">
            Android APK
          </h3>
          <p className="mt-2 text-[14px] leading-relaxed text-[#A0A6B4] min-h-[42px]">
            Install the universal APK directly on your phone or tablet without Google Play.
          </p>

          <ul className="mt-4 space-y-1.5 border-t border-white/5 pt-3 text-xs text-[#8A92A3]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="size-3.5 text-ember shrink-0" />
              <span>{SITE.apk.version} · Universal APK · {SITE.apk.size}</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="size-3.5 text-ember shrink-0" />
              <span>Offline habit tracking · No analytics</span>
            </li>
          </ul>
        </div>

        <div className="mt-5 flex min-h-11 items-center justify-between gap-3 border-t border-white/5 pt-3.5 text-xs font-bold uppercase tracking-wider text-ember group-hover:text-[#FFA366]">
          <span className="min-w-0 break-words">Download APK</span>
          <ArrowRight aria-hidden="true" className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
        </div>
      </DownloadApkButton>

      {/* 2. Web App (Browser / PWA) */}
      <Link to="/app" className={cardBase}>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className={iconClass}>
              <Globe2 aria-hidden="true" className="size-6" />
            </span>
            <span className={badgeClass} aria-label={`Web app version ${SITE.webVersion}`}>
              v{SITE.webVersion}
            </span>
          </div>

          <h3 className="mt-4 font-display text-[20px] font-bold text-foreground">
            Web App
          </h3>
          <p className="mt-2 text-[14px] leading-relaxed text-[#A0A6B4] min-h-[42px]">
            Open the current version in your browser. The workspace adapts to mobile or desktop screens.
          </p>

          <ul className="mt-4 space-y-1.5 border-t border-white/5 pt-3 text-xs text-[#8A92A3]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="size-3.5 text-ember shrink-0" />
              <span>Installable PWA · Works offline</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="size-3.5 text-ember shrink-0" />
              <span>Runs in browser at /app</span>
            </li>
          </ul>
        </div>

        <div className="mt-5 flex min-h-11 items-center justify-between gap-3 border-t border-white/5 pt-3.5 text-xs font-bold uppercase tracking-wider text-ember group-hover:text-[#FFA366]">
          <span className="min-w-0 break-words">Open Web App</span>
          <ArrowRight aria-hidden="true" className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
        </div>
      </Link>

      {[
        { title: "Windows", icon: Monitor, detail: "Install Daily Spark in its own desktop window. Includes the offline WebView2 installer.", links: [["Download .exe · x64", SITE.desktop.windowsExe]] },
        { title: "Linux", icon: Terminal, detail: "A standalone desktop app for x86_64 Linux. Choose AppImage or a Debian/Ubuntu package.", links: [["Download .AppImage", SITE.desktop.linuxAppImage], ["Download .deb", SITE.desktop.linuxDeb]] },
        { title: "macOS", icon: Monitor, detail: "Drag Daily Spark into Applications. Choose the build that matches your Mac.", links: [["Apple Silicon · .dmg", SITE.desktop.macArm], ["Intel Mac · .dmg", SITE.desktop.macIntel]] },
      ].map(({ title, icon: Icon, detail, links }) => (
        <div key={title} className={cardBase}>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className={iconClass}><Icon aria-hidden="true" className="size-6" /></span>
              <span className={badgeClass} aria-label={`${title} version ${SITE.desktop.version}`}>{SITE.desktop.version}</span>
            </div>
            <h3 className="mt-4 font-display text-xl font-bold text-foreground">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A0A6B4]">{detail}</p>
            <p className="mt-4 text-xs text-[#A0A6B4]">Works offline · Local data · No account</p>
          </div>
          <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
            {links.map(([label, href]) => <a key={href} href={href} className="flex min-h-11 min-w-0 items-center justify-between gap-3 rounded-lg bg-ember/10 px-3 py-2.5 text-xs font-semibold leading-5 text-ember transition-colors hover:bg-ember/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember"><span className="min-w-0 break-words">{label}</span><ArrowRight aria-hidden="true" className="size-4 shrink-0" /></a>)}
          </div>
        </div>
      ))}
    </div>
  );
}
