import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  Smartphone,
  Globe2,
  Calendar,
  BarChart3,
  CheckCircle2,
  Clock,
  Download,
  FolderOpen,
  Lock,
  ShieldCheck,
  ArrowUpRight,
  ChevronDown,
  Github,
  GitBranch,
  Package,
  Flame,
  Check,
  Sparkles,
  Zap,
  HardDrive,
} from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/landing/SiteChrome";
import { DeferredToaster } from "@/components/ui/DeferredToaster";
import { DownloadApkButton } from "@/components/ui/DownloadApkButton";
import { DemoPhone } from "@/components/landing/DemoPhone";
import { DotMatrixChart } from "@/components/charts/DotMatrixChart";
import { MiniTrendChart } from "@/components/charts/MiniTrendChart";
import { Tilt3DCard } from "@/components/landing/Tilt3DCard";
import { Habit3DMatrix } from "@/components/landing/Habit3DMatrix";
import { BlurText } from "@/components/reactbits/BlurText";
import { ShinyText } from "@/components/reactbits/ShinyText";
import { SpotlightCard } from "@/components/reactbits/SpotlightCard";
import { Magnet } from "@/components/reactbits/Magnet";
import { ClickSpark } from "@/components/reactbits/ClickSpark";
import { CountUp } from "@/components/reactbits/CountUp";
import { useReveal } from "@/hooks/use-reveal";
import { SITE, SITE_FAQS } from "@/lib/site";
import { PlatformDownloadGrid } from "@/components/landing/PlatformDownloadGrid";

const ScreensGallery = lazy(() =>
  import("./ScreensGallery").then(({ ScreensGallery: Gallery }) => ({ default: Gallery })),
);

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const HERO_PRESETS = {
  week: {
    label: "Week",
    value: "86%",
    badge: "+14%",
    bars: [0.45, 0.72, 0.58, 0.9, 0.75, 0.95, 0.86],
    trend: [0.5, 0.65, 0.6, 0.88, 0.76, 0.82, 0.94],
    trendLabels: ["M", "T", "W", "T", "F", "S", "S"],
  },
  month: {
    label: "Month",
    value: "82%",
    badge: "+9%",
    bars: [0.52, 0.68, 0.78, 0.64, 0.82, 0.88, 0.79, 0.92, 0.84],
    trend: [0.58, 0.62, 0.74, 0.7, 0.85, 0.82, 0.9],
    trendLabels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7"],
  },
  all: {
    label: "All",
    value: "91%",
    badge: "+22%",
    bars: [0.6, 0.7, 0.76, 0.82, 0.88, 0.84, 0.91, 0.95, 0.92],
    trend: [0.62, 0.72, 0.79, 0.84, 0.88, 0.9, 0.95],
    trendLabels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
  },
} as const;

const INITIAL_DEMO_HABITS = [
  { id: "read", title: "Read 20 pages", meta: "18 day streak · Morning", done: true, color: "bg-green-bright" },
  { id: "walk", title: "Morning walk", meta: "12 day streak · 25 min", done: true, color: "bg-green-bright" },
  { id: "focus", title: "Deep focus block", meta: "6 day streak · 45 min", done: false, color: "bg-ink" },
];

const MARQUEE_ITEMS = [
  "100% Offline-First",
  "Zero Accounts Required",
  "No Ads or Paywalls",
  "No Analytics or Tracking",
  "Encrypted Local Backups",
  "Android · Windows · Linux · macOS · Web",
  "MIT Licensed Open Source",
  "Calm, Anti-Addictive Design",
];

const PRINCIPLES = [
  "No AI coaching",
  "No gamification guilt",
  "No social feeds",
  "No leaderboards",
  "No pushy streaks",
  "No forced reminders",
  "No cloud lock-in",
  "No paywalls or ads",
] as const;

export interface LandingPageProps {
  targetSection?: "features" | "screens" | "get";
}

export function LandingPage({ targetSection }: LandingPageProps) {
  useReveal();
  const [screensReady, setScreensReady] = useState(
    () =>
      targetSection === "screens" ||
      typeof window === "undefined" ||
      !("IntersectionObserver" in window),
  );
  const [heroRange, setHeroRange] = useState<keyof typeof HERO_PRESETS>("week");
  const [demoHabits, setDemoHabits] = useState(INITIAL_DEMO_HABITS);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const screensSectionRef = useRef<HTMLElement>(null);
  const renderScreens = targetSection === "screens" || screensReady;
  const isHome = !targetSection;
  const FeaturesHeading = targetSection === "features" ? "h1" : "h2";
  const ScreensHeading = targetSection === "screens" ? "h1" : "h2";

  const activePreset = HERO_PRESETS[heroRange];
  const doneCount = demoHabits.filter((h) => h.done).length;
  const demoPct = Math.round((doneCount / demoHabits.length) * 100);

  const toggleDemoHabit = (id: string) => {
    setDemoHabits((prev) =>
      prev.map((h) => (h.id === id ? { ...h, done: !h.done } : h)),
    );
  };

  useEffect(() => {
    if (renderScreens) return;
    const node = screensSectionRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setScreensReady(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [renderScreens]);

  return (
    <ClickSpark sparkColor="#F97316" sparkSize={9} sparkRadius={26} sparkCount={8}>
      <div className="min-h-screen overflow-x-clip bg-canvas text-ink">
      <SiteHeader />

      <main id="main" tabIndex={-1} className="focus:outline-none">
        {isHome && (
          <>
            {/* HERO SECTION */}
            <section className="relative mx-auto max-w-[1160px] px-4 pb-14 pt-10 sm:px-6 sm:pt-16 lg:pb-20">
              {/* Subtle warm ambient radial glow behind hero */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 -z-0 h-[520px] w-[820px] -translate-x-1/2 rounded-full opacity-50 blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(249,115,22,0.16) 0%, rgba(22,163,74,0.06) 45%, transparent 72%)",
                }}
              />

              <div className="relative z-10 grid items-center gap-12 lg:grid-cols-12">
                {/* Left Copy */}
                <div className="lg:col-span-6">
                  <motion.a
                    href={`${SITE.releases}/tag/${SITE.apk.version}`}
                    target="_blank"
                    rel="noreferrer"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: EASE_OUT }}
                    className="group mb-6 inline-flex items-center gap-2.5 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-semibold text-ink-secondary shadow-[var(--shadow-card)] transition-all hover:border-border-hi hover:text-ink"
                  >
                    <span className="relative flex size-2.5 items-center justify-center" aria-hidden="true">
                      <span className="animate-pulse-ring absolute inline-flex size-full rounded-full bg-green-bright" />
                      <span className="relative inline-flex size-2 rounded-full bg-green-bright" />
                    </span>
                    <span>Fresh release</span>
                    <strong className="text-ink">{SITE.apk.version}</strong>
                    <span className="text-faint">·</span>
                    <span className="text-ink-secondary group-hover:text-orange transition-colors">
                      View notes
                    </span>
                    <ArrowUpRight className="size-3.5 text-faint transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </motion.a>

                  <h1 className="font-display text-[44px] font-bold leading-[1.04] tracking-[-0.035em] text-ink sm:text-[62px]">
                    <BlurText text="Show up. Tick it." delay={0.05} stagger={0.08} className="block" />
                    <span className="relative inline-block">
                      <ShinyText text="Keep going." speedSec={3.4} />
                      <motion.svg
                        viewBox="0 0 260 14"
                        fill="none"
                        className="absolute -bottom-1 left-0 w-full"
                        aria-hidden="true"
                      >
                        <motion.path
                          d="M4 10C65 3 195 3 256 10"
                          stroke="var(--orange)"
                          strokeWidth="4"
                          strokeLinecap="round"
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{ pathLength: 1, opacity: 0.55 }}
                          transition={{ duration: 0.85, delay: 0.48, ease: EASE_OUT }}
                        />
                      </motion.svg>
                    </span>
                  </h1>

                  <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT }}
                    className="mt-6 max-w-lg text-[16.5px] leading-relaxed text-ink-secondary sm:text-[18.5px]"
                  >
                    A calm, 100% offline-first habit &amp; streak tracker engineered for quiet daily consistency. Zero accounts, zero ads, zero telemetry.
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.22, ease: EASE_OUT }}
                    className="mt-8 flex flex-wrap items-center gap-3"
                  >
                    <Magnet strength={0.18}>
                      <DownloadApkButton className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full bg-ink px-7 text-[15px] font-semibold text-surface shadow-[var(--shadow-nav)] transition-all hover:-translate-y-0.5 hover:opacity-92 active:scale-[0.98]" />
                    </Magnet>
                    <Magnet strength={0.18}>
                      <Link
                        to="/app"
                        className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full border border-border bg-surface px-7 text-[15px] font-semibold text-ink shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-border-hi hover:bg-surface-soft active:scale-[0.98]"
                      >
                        Open Web App
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </Link>
                    </Magnet>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.34 }}
                    className="mt-7 flex flex-wrap items-center gap-5 text-xs font-semibold text-faint"
                  >
                    <a href={SITE.repo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 transition-colors hover:text-ink">
                      <Github className="size-4" aria-hidden="true" /> GitHub
                    </a>
                    <a href={SITE.gitlab.repo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 transition-colors hover:text-ink">
                      <GitBranch className="size-4" aria-hidden="true" /> GitLab
                    </a>
                    <a href={SITE.fdroid.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 transition-colors hover:text-ink">
                      <Package className="size-4" aria-hidden="true" /> F-Droid
                    </a>
                    <Link to="/download" className="inline-flex items-center gap-1.5 transition-colors hover:text-ink">
                      <Download className="size-4" aria-hidden="true" /> All platforms
                    </Link>
                  </motion.div>
                </div>

                {/* Right Interactive Animated Bento Showcase */}
                <div className="relative lg:col-span-6">
                  {/* Floating ambient chips */}
                  <div className="animate-float-slow pointer-events-none absolute -right-2 -top-5 z-20 hidden items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2 text-xs font-bold text-ink shadow-[var(--shadow-nav)] sm:inline-flex">
                    <Flame className="size-4 text-orange" aria-hidden="true" />
                    <span><CountUp to={18} /> day streak</span>
                  </div>
                  <div className="animate-float-delayed pointer-events-none absolute -bottom-4 -left-4 z-20 hidden items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2 text-xs font-bold text-ink shadow-[var(--shadow-nav)] sm:inline-flex">
                    <ShieldCheck className="size-4 text-green" aria-hidden="true" />
                    <span>0 trackers · Offline</span>
                  </div>

                  <Tilt3DCard maxTilt={5} perspective={1200} className="rounded-[28px]">
                    <motion.div
                      initial={{ opacity: 0, y: 24, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.6, delay: 0.14, ease: EASE_OUT }}
                      className="grid gap-4"
                    >
                    {/* Card 1: Interactive DotMatrixChart with range toggle */}
                    <div className="rounded-[22px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-faint">
                            Consistency Matrix
                          </p>
                          <motion.p
                            key={activePreset.value}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25 }}
                            className="mt-0.5 text-3xl font-bold tracking-tight text-ink"
                          >
                            {activePreset.value}{" "}
                            <span className="text-sm font-medium text-faint">completed</span>
                          </motion.p>
                        </div>

                        <div className="inline-flex rounded-full border border-border bg-surface-soft p-1">
                          {(Object.keys(HERO_PRESETS) as Array<keyof typeof HERO_PRESETS>).map((key) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setHeroRange(key)}
                              className={`relative rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                                heroRange === key ? "text-surface" : "text-ink-secondary hover:text-ink"
                              }`}
                            >
                              {heroRange === key && (
                                <motion.span
                                  layoutId="hero-range-pill"
                                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                                  className="absolute inset-0 rounded-full bg-ink"
                                />
                              )}
                              <span className="relative z-10">{HERO_PRESETS[key].label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <DotMatrixChart
                        key={heroRange}
                        bars={[...activePreset.bars]}
                        badgeLabel={activePreset.badge}
                        height={96}
                        ariaLabel="Interactive consistency dot matrix"
                      />
                    </div>

                    {/* Row of 2 compact cards */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {/* Interactive Habit Check-in Mini Card */}
                      <div className="rounded-[22px] border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
                        <div className="mb-3 flex items-center justify-between">
                          <p className="text-xs font-bold uppercase tracking-[0.1em] text-faint">
                            Try Today
                          </p>
                          <span className="rounded-full bg-orange-soft px-2 py-0.5 text-[11px] font-bold text-orange">
                            {demoPct}%
                          </span>
                        </div>
                        <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                          <motion.div
                            className="h-full rounded-full bg-orange"
                            animate={{ width: `${demoPct}%` }}
                            transition={{ type: "spring", stiffness: 260, damping: 28 }}
                          />
                        </div>
                        <div className="space-y-2">
                          {demoHabits.map((h) => (
                            <motion.button
                              key={h.id}
                              type="button"
                              whileTap={{ scale: 0.97 }}
                              onClick={() => toggleDemoHabit(h.id)}
                              className="flex w-full items-center gap-2.5 rounded-[14px] bg-surface-soft px-2.5 py-2 text-left transition-colors hover:bg-surface-muted cursor-pointer"
                            >
                              <span
                                className={`h-7 w-[3px] shrink-0 rounded-full transition-colors ${
                                  h.done ? "bg-green-bright" : "bg-ink"
                                }`}
                              />
                              <div className="min-w-0 flex-1">
                                <p className={`truncate text-xs font-semibold ${h.done ? "text-faint line-through" : "text-ink"}`}>
                                  {h.title}
                                </p>
                                <p className="truncate text-[10.5px] text-faint">{h.meta}</p>
                              </div>
                              <span
                                className={`flex size-6 shrink-0 items-center justify-center rounded-full border transition-all ${
                                  h.done
                                    ? "border-green bg-green text-white"
                                    : "border-border-hi bg-surface text-transparent"
                                }`}
                              >
                                <Check className="size-3.5" strokeWidth={2.8} />
                              </span>
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      {/* Animated MiniTrendChart Card */}
                      <div className="flex flex-col justify-between rounded-[22px] border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
                        <div className="mb-2 flex items-center justify-between">
                          <p className="text-xs font-bold uppercase tracking-[0.1em] text-faint">
                            Momentum
                          </p>
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-soft px-2 py-0.5 text-[10.5px] font-bold text-green">
                            <Sparkles className="size-3" aria-hidden="true" />
                            Trending up
                          </span>
                        </div>
                        <MiniTrendChart
                          key={`trend-${heroRange}`}
                          values={[...activePreset.trend]}
                          labels={[...activePreset.trendLabels]}
                          height={120}
                          ariaLabel="Interactive habit momentum trend"
                        />
                      </div>
                    </div>
                    </motion.div>
                  </Tilt3DCard>
                </div>
              </div>
            </section>

            {/* CONTINUOUS MARQUEE STRIP */}
            <div className="border-y border-border bg-surface py-3.5 overflow-hidden">
              <div className="animate-marquee flex items-center gap-8">
                {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                  <span
                    key={`${item}-${idx}`}
                    className="inline-flex shrink-0 items-center gap-3 text-xs font-bold uppercase tracking-[0.12em] text-ink-secondary"
                  >
                    <span className="size-1.5 rounded-full bg-orange" aria-hidden="true" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* INTERACTIVE 3D ISOMETRIC MATRIX */}
            <section className="mx-auto max-w-[1160px] px-4 pt-16 sm:px-6 sm:pt-20">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, ease: EASE_OUT }}
              >
                <Habit3DMatrix />
              </motion.div>
            </section>
          </>
        )}

        {/* ASYMMETRIC BENTO FEATURES SECTION */}
        {(isHome || targetSection === "features") && (
          <section id="features" className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6 sm:py-22">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="max-w-2xl"
            >
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-orange">
                Built for calm consistency
              </p>
              <FeaturesHeading className="mt-2 font-display text-[34px] font-bold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[46px]">
                <BlurText text="Everything you need." inView stagger={0.055} />
                <br />
                <BlurText text="Nothing that nags." inView delay={0.18} stagger={0.055} className="text-ink-secondary" />
              </FeaturesHeading>
            </motion.div>

            <div className="mt-10 grid gap-4 md:grid-cols-12">
              {/* Large Bento Card 1 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
                whileHover={{ y: -4 }}
                className="md:col-span-7"
              >
                <SpotlightCard
                  spotlightColor="rgba(249, 115, 22, 0.13)"
                  className="group flex h-full flex-col justify-between rounded-[26px] border border-border bg-surface p-6 shadow-[var(--shadow-card)] transition-colors hover:border-border-hi"
                >
                  <div>
                    <span className="inline-flex size-12 items-center justify-center rounded-[16px] bg-orange-soft text-orange transition-transform group-hover:scale-105">
                      <CheckCircle2 className="size-6" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-display text-[22px] font-bold text-ink">
                      Fast, flexible daily check-ins
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-secondary">
                      Track simple yes/no habits, measurable goals like water or pages, and habits you want to avoid - all from one calm surface.
                    </p>
                  </div>
                  <div className="mt-6 grid grid-cols-3 gap-2.5">
                    {[
                      { label: "Check-in", val: "1 tap", tone: "bg-green-soft text-green" },
                      { label: "Measurable", val: "Goals", tone: "bg-orange-soft text-orange" },
                      { label: "Avoid", val: "Clean days", tone: "bg-blue-soft text-blue" },
                    ].map((chip) => (
                      <div key={chip.label} className="rounded-[16px] bg-surface-soft p-3 text-center">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${chip.tone}`}>
                          {chip.val}
                        </span>
                        <p className="mt-1.5 text-xs font-semibold text-ink">{chip.label}</p>
                      </div>
                    ))}
                  </div>
                </SpotlightCard>
              </motion.div>

              {/* Medium Bento Card 2 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT }}
                whileHover={{ y: -4 }}
                className="md:col-span-5"
              >
                <SpotlightCard
                  spotlightColor="rgba(22, 163, 74, 0.13)"
                  className="group flex h-full flex-col justify-between rounded-[26px] border border-border bg-surface p-6 shadow-[var(--shadow-card)] transition-colors hover:border-border-hi"
                >
                  <div>
                    <span className="inline-flex size-12 items-center justify-center rounded-[16px] bg-green-soft text-green transition-transform group-hover:scale-105">
                      <ShieldCheck className="size-6" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-display text-[22px] font-bold text-ink">
                      100% airgapped &amp; local
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      Zero accounts, zero cloud servers, zero telemetry. Export or restore encrypted JSON backups anytime.
                    </p>
                  </div>
                  <div className="mt-6 flex items-center gap-3 rounded-[16px] bg-surface-soft p-3.5">
                    <HardDrive className="size-5 shrink-0 text-green" aria-hidden="true" />
                    <p className="text-xs font-semibold text-ink">
                      Stored strictly on your own device.
                    </p>
                  </div>
                </SpotlightCard>
              </motion.div>

              {/* Compact Bento Cards Row */}
              {[
                {
                  icon: FolderOpen,
                  tint: "bg-blue-soft text-blue",
                  title: "Routines & collections",
                  body: "Group habits into morning, study, health, or evening flows.",
                  delay: 0.05,
                },
                {
                  icon: Calendar,
                  tint: "bg-orange-soft text-orange",
                  title: "Real-world schedules",
                  body: "Daily, specific days, weekly targets, pause, snooze, and vacation mode.",
                  delay: 0.1,
                },
                {
                  icon: Clock,
                  tint: "bg-green-soft text-green",
                  title: "Focus timer built in",
                  body: "Launch a calm timed session right from any habit and log the time automatically.",
                  delay: 0.15,
                },
              ].map(({ icon: Icon, tint, title, body, delay }) => (
                <motion.article
                  key={title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay, ease: EASE_OUT }}
                  whileHover={{ y: -4 }}
                  className="group rounded-[26px] border border-border bg-surface p-6 shadow-[var(--shadow-card)] transition-colors hover:border-border-hi md:col-span-4"
                >
                  <span className={`inline-flex size-11 items-center justify-center rounded-[14px] transition-transform group-hover:scale-105 ${tint}`}>
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-[18px] font-bold text-ink">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{body}</p>
                </motion.article>
              ))}
            </div>

            {/* Refuses to add band */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="mt-8 rounded-[26px] border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-faint">
                  What Daily Spark refuses to add
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-soft px-3 py-1 text-xs font-bold text-orange">
                  <Zap className="size-3.5" aria-hidden="true" /> Anti-addictive by design
                </span>
              </div>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {PRINCIPLES.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2.5 rounded-[14px] bg-surface-soft px-3.5 py-2.5 text-sm font-medium text-ink"
                  >
                    <span className="size-2 shrink-0 rounded-full bg-orange" aria-hidden="true" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </section>
        )}

        {/* INTERACTIVE PREVIEW */}
        {(isHome || targetSection === "screens") && (
          <section ref={screensSectionRef} id="screens" className="mx-auto max-w-[1160px] px-4 py-14 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="mb-8 flex flex-wrap items-end justify-between gap-4"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-orange">
                  Interactive preview
                </p>
                <ScreensHeading className="mt-2 font-display text-[32px] font-bold tracking-[-0.03em] text-ink sm:text-[42px]">
                  Explore every screen live.
                </ScreensHeading>
              </div>
              <Link
                to="/app"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-surface px-5 text-sm font-semibold text-ink shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:bg-surface-soft"
              >
                <Smartphone className="size-4" aria-hidden="true" />
                Launch full app
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.55, ease: EASE_OUT }}
              className="flex justify-center rounded-[32px] border border-border bg-surface p-6 shadow-[var(--shadow-nav)] sm:p-10"
            >
              {renderScreens ? (
                targetSection === "screens" ? (
                  <Suspense fallback={<p className="py-12 text-sm text-faint">Loading preview...</p>}>
                    <ScreensGallery screensLoadedOnDemand={false} />
                  </Suspense>
                ) : (
                  <DemoPhone />
                )
              ) : (
                <div className="py-20 text-sm text-faint">Loading interactive preview...</div>
              )}
            </motion.div>
          </section>
        )}

        {/* DOWNLOAD SECTION */}
        {(isHome || targetSection === "get") && (
          <section id="get" className="mx-auto max-w-[1160px] px-4 py-14 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="rounded-[32px] border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-10"
            >
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div className="max-w-xl">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-orange">
                    Download
                  </p>
                  <h2 className="mt-2 font-display text-[32px] font-bold tracking-[-0.03em] text-ink sm:text-[40px]">
                    Every device. Zero lock-in.
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    Android, Windows, Linux, macOS, and offline-capable Web PWA. Signed releases with checksums.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-soft px-3 py-1.5 text-xs font-bold text-green">
                  <Lock className="size-3.5" aria-hidden="true" />
                  {SITE.apk.version} verified
                </span>
              </div>
              <PlatformDownloadGrid />
            </motion.div>
          </section>
        )}

        {/* FAQ ACCORDION */}
        {isHome && (
          <section id="faq" className="mx-auto max-w-[840px] px-4 py-14 sm:px-6">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-orange">FAQ</p>
              <h2 className="mt-2 font-display text-[32px] font-bold tracking-[-0.03em] text-ink sm:text-[40px]">
                Questions, answered.
              </h2>
            </div>
            <div className="mt-8 divide-y divide-divider rounded-[26px] border border-border bg-surface shadow-[var(--shadow-card)]">
              {SITE_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.question} className="px-6 py-1">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex min-h-[60px] w-full items-center justify-between gap-4 py-3 text-left text-[15.5px] font-semibold text-ink cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`size-4 shrink-0 text-faint transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-orange" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: EASE_OUT }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 text-sm leading-relaxed text-ink-secondary">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* HIGH-CONTRAST FINAL CONVERSION CTA */}
        {isHome && (
          <section className="mx-auto max-w-[1160px] px-4 pb-6 pt-8 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: EASE_OUT }}
              className="relative overflow-hidden rounded-[32px] bg-[#1A1A1A] px-6 py-14 text-center text-[#FFFFFF] shadow-[var(--shadow-nav)] sm:px-12 sm:py-18"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full opacity-35 blur-3xl"
                style={{ backgroundColor: "#F97316" }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-20 size-72 rounded-full opacity-20 blur-3xl"
                style={{ backgroundColor: "#22C55E" }}
              />
              <div className="relative z-10 mx-auto max-w-2xl">
                <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-white/85">
                  <Globe2 className="size-3.5 text-[#F97316]" aria-hidden="true" />
                  Free forever · Open source
                </p>
                <h2 className="mt-5 font-display text-[34px] font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-[48px]">
                  Build habits quietly.
                  <br />
                  Own every day.
                </h2>
                <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/70 sm:text-base">
                  Start right in your browser or grab the offline app for Android, Windows, Linux, and macOS.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <Magnet strength={0.2}>
                    <Link
                      to="/app"
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#FFFFFF] px-7 text-[15px] font-bold text-[#1A1A1A] transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
                    >
                      Open Daily Spark
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Magnet>
                  <Magnet strength={0.2}>
                    <Link
                      to="/download"
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-7 text-[15px] font-semibold text-white transition-colors hover:bg-white/15"
                    >
                      <Download className="size-4" aria-hidden="true" />
                      Download
                    </Link>
                  </Magnet>
                </div>
              </div>
            </motion.div>
          </section>
        )}
      </main>

      <SiteFooter />
      <DeferredToaster />
      </div>
    </ClickSpark>
  );
}
