import { Capacitor } from "@capacitor/core";
import {
  Outlet,
  Link,
  createRootRoute,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Compass } from "lucide-react";

import appCss from "../styles.css?url";
import { SITE } from "@/lib/site";
import { getStoredTheme, applyThemeToDocument } from "@/lib/habits/appearance";
import { registerServiceWorker, UpdateToast } from "@/lib/pwa";
import { WebsiteSplash } from "@/components/landing/WebsiteSplash";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md rounded-[22px] border border-border bg-surface p-8 text-center shadow-[var(--shadow-card)]">
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-[16px] bg-orange-soft text-orange">
          <Compass className="size-7" aria-hidden="true" />
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-faint">404</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex h-11 items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-surface transition-opacity hover:opacity-90"
          >
            Go home
          </Link>
          <Link
            to="/download"
            className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-surface-soft px-6 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
          >
            Download App
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md rounded-[22px] border border-border bg-surface p-8 text-center shadow-[var(--shadow-card)]">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          Something went wrong. Your habits are safe on this device. Try again or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex h-11 items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-surface transition-opacity hover:opacity-90 cursor-pointer"
          >
            Try again
          </button>
          <a
            href={SITE.basePath}
            className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-surface-soft px-6 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { title: "Daily Spark" },
      { name: "description", content: "A calm, offline-first habit and streak tracker." },
      { name: "author", content: "sahaya-savari" },
      { name: "theme-color", content: "#F3F2EE" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <>
      <HeadContent />
      {children}
      <Scripts />
    </>
  );
}

function RootComponent() {
  const onAppRoute = useRouterState({
    select: (state) => state.matches.some((match) => match.routeId === "/app"),
  });
  useEffect(() => {
    if (!Capacitor.isNativePlatform() && !onAppRoute) applyThemeToDocument(getStoredTheme());
  }, [onAppRoute]);

  useEffect(() => {
    registerServiceWorker();
  }, []);

  return (
    <>
      <WebsiteSplash />
      <Outlet />
      <UpdateToast />
    </>
  );
}
