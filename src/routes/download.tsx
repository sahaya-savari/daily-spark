import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  Smartphone,
  CheckCircle2,
  Download as DownloadIcon,
  Github,
  GitBranch,
  Package,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/landing/SiteChrome";
import { DownloadApkButton } from "@/components/ui/DownloadApkButton";
import { SITE, siteUrl } from "@/lib/site";
import { PlatformDownloadGrid } from "@/components/landing/PlatformDownloadGrid";

const title = "Download Daily Spark for Android, Web, Windows, Linux and macOS";
const description =
  "Download the Android APK or standalone Windows, Linux and macOS apps. Daily Spark also works in your browser. Choose your platform and see the current app version.";

export const Route = createFileRoute("/download")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: siteUrl("/download") },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: siteUrl("/download") }],
  }),
  component: Download,
});

const STEPS = [
  {
    title: "Download the APK",
    body: `Tap the button above. You get ${SITE.apk.filename} (${SITE.apk.size}), downloaded directly from this website.`,
  },
  {
    title: "Open the file",
    body: "Android will ask whether your browser may install apps. Allow it for this one install, then confirm.",
  },
  {
    title: "Start tracking",
    body: "Launch Daily Spark and add your first habit. There is no sign-up, no email, and nothing to verify.",
  },
] as const;

function Download() {
  return (
    <div className="min-h-screen w-full bg-canvas text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[90] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-surface"
      >
        Skip to content
      </a>
      <SiteHeader />

      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[1160px] px-4 py-12 outline-none sm:px-6 sm:py-18">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-orange">
            Download
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-[-0.03em] text-ink sm:text-5xl md:text-6xl">
            Every device. Zero lock-in.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-ink-secondary sm:text-lg">
            Choose the version that fits your device. Every option keeps the same calm, offline-first experience.
          </p>

          <p className="mt-5 rounded-[18px] border border-border bg-surface px-4 py-3 text-sm leading-relaxed text-ink-secondary shadow-[var(--shadow-card)]">
            Android APK: <strong className="text-ink">{SITE.apk.version}</strong> · Desktop apps (Windows, Linux, macOS):{" "}
            <strong className="text-ink">{SITE.desktop.version}</strong> · Data stays locally on your device.
          </p>
        </motion.div>

        <section aria-labelledby="platforms-title" className="mt-8 sm:mt-10">
          <h2 id="platforms-title" className="sr-only">Choose your platform</h2>
          <div className="rounded-[28px] border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-7">
            <PlatformDownloadGrid />
          </div>
        </section>

        <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-ink">Already have a streak to bring with you?</h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Create a backup from your streak names and completed days, then import it in the app.
            </p>
          </div>
          <Link
            to="/backup-creator"
            className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border bg-surface-soft px-5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
          >
            Open Streak Backup Creator
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </section>

        {/* Primary Android install card */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 rounded-[28px] border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-9"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-green-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-green">
            <Smartphone aria-hidden="true" className="size-3.5" />
            <span>Official Android APK</span>
          </div>

          <h2 className="mt-3 font-display text-2xl font-bold text-ink sm:text-3xl">
            Daily Spark for Android
          </h2>
          <p className="mt-1.5 text-sm text-ink-secondary sm:text-base">
            Direct same-origin APK download with no external redirect or Daily Spark account required.
          </p>

          <div className="mt-6 flex flex-col flex-wrap items-stretch gap-3 sm:flex-row sm:items-center">
            <DownloadApkButton className="inline-flex h-[52px] items-center justify-center gap-2.5 rounded-full bg-ink px-7 text-[15px] font-semibold text-surface shadow-[var(--shadow-nav)] transition-all hover:-translate-y-0.5 hover:opacity-92">
              <DownloadIcon aria-hidden="true" className="size-4.5" />
              <span>Download APK ({SITE.apk.size})</span>
            </DownloadApkButton>

            <a
              href={SITE.gitlab.releases}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full border border-border bg-surface-soft px-5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
            >
              <GitBranch aria-hidden="true" className="size-4 text-orange" />
              <span>GitLab Releases</span>
            </a>

            <a
              href={`${SITE.repo}/blob/main/.fdroid.yml`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full border border-border bg-surface-soft px-5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
              title="Official F-Droid Open Source Catalog (Pending Review)"
            >
              <Package aria-hidden="true" className="size-4 text-blue" />
              <span>F-Droid</span>
              <span className="rounded-full bg-blue-soft px-2 py-0.5 text-[10px] font-bold uppercase text-blue">
                Pending
              </span>
            </a>

            <a
              href={SITE.releases}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full border border-border bg-surface-soft px-5 text-sm font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
            >
              <Github aria-hidden="true" className="size-4" />
              <span>GitHub Releases</span>
            </a>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-divider pt-6 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-faint">Version</dt>
              <dd className="mt-1 font-bold text-ink">{SITE.apk.version}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-faint">File Size</dt>
              <dd className="mt-1 font-bold text-ink">{SITE.apk.size}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-faint">Architecture</dt>
              <dd className="mt-1 font-bold text-ink">Universal (arm64, x86)</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-faint">Privacy</dt>
              <dd className="mt-1 font-bold text-green">Offline-first</dd>
            </div>
          </dl>
        </motion.section>

        {/* Install steps */}
        <section className="mt-10 rounded-[26px] border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
          <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">How to install</h2>
          <ol className="mt-5 divide-y divide-divider">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                <span className="grid size-8 flex-none place-items-center rounded-full bg-surface-soft text-sm font-bold text-ink border border-border">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-ink">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Alternative Android Installers */}
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-[22px] border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
            <h3 className="font-display text-lg font-bold text-ink">Obtainium (Recommended)</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Track and auto-update Daily Spark directly from GitHub Releases with zero third-party tracking.
            </p>
            <a
              href="https://github.com/ImranR98/Obtainium"
              target="_blank"
              rel="noreferrer"
              className="mt-3.5 inline-flex items-center gap-1.5 text-sm font-semibold text-orange hover:underline"
            >
              Get Obtainium setup guide
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>

          <div className="rounded-[22px] border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
            <h3 id="fdroid" className="font-display text-lg font-bold text-ink">F-Droid Compatible</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Built from 100% open source code. Clean reproducible build recipe (.fdroid.yml) ready for F-Droid repositories.
            </p>
            <a
              href="https://github.com/sahaya-savari/daily-spark/blob/main/.fdroid.yml"
              target="_blank"
              rel="noreferrer"
              className="mt-3.5 inline-flex items-center gap-1.5 text-sm font-semibold text-orange hover:underline"
            >
              View .fdroid.yml build recipe
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="mt-6 rounded-[22px] border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
          <h2 className="font-display text-lg font-bold text-ink">Desktop installation notes</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Windows 10/11 x64 · Linux x86_64 · macOS 11 or newer. On Linux, make the AppImage executable before opening it; some distributions also need FUSE compatibility libraries. On macOS, open the DMG and drag Daily Spark into Applications.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            These desktop builds are unsigned, and macOS builds are not Apple-notarized. Windows may show SmartScreen and macOS may block an unrecognized developer. Review the release notes before installing.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Moving from the web app or an older browser launcher? Export a Full Backup there, then import it in desktop Settings. Desktop data is stored separately. Background desktop reminders and Android widgets are not included.
          </p>
          <div className="mt-4 flex flex-wrap gap-5 text-sm font-semibold text-orange">
            <a href={SITE.desktop.releaseUrl} className="inline-flex min-h-10 items-center hover:underline">
              GitHub release and checksums
            </a>
            <a href={SITE.desktop.gitlabReleaseUrl} className="inline-flex min-h-10 items-center hover:underline">
              GitLab download mirror
            </a>
          </div>
        </section>

        {/* Privacy / provenance */}
        <section className="mt-6 rounded-[22px] border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink sm:text-xl">
            <ShieldCheck aria-hidden="true" className="size-5 text-green" />
            What you are installing
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            {SITE.apk.filename} is the same file published on GitHub Releases - no bundling, no extra permissions added by this site. The app has no account system, no analytics, and no ads, so your habits stay on your phone.
          </p>
          <ul className="mt-4 space-y-2 text-sm font-medium text-ink">
            {["No account or sign-up", "Works fully offline", "No ads, analytics, or tracking"].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 aria-hidden="true" className="size-4 flex-none text-green" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <a href={SITE.issues} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-orange hover:underline">
            Something not working? Open an issue on GitHub
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
