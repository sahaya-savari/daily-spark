import { useState, type ReactNode } from "react";
import { PanelLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export function DesktopNavigationRail({ children }: { children: ReactNode }) {
  const [expanded, setExpanded] = useState<boolean | null>(null);
  return (
    <aside
      data-rail-state={expanded === null ? "auto" : expanded ? "expanded" : "collapsed"}
      className={cn(
        "desktop-rail hidden md:flex shrink-0 sticky top-0 h-dvh flex-col gap-4 overflow-y-auto overflow-x-hidden border-r border-border bg-surface p-3",
        expanded === null ? "w-20 lg:w-60" : expanded ? "w-60" : "w-20",
      )}
    >
      <div className="flex flex-1 flex-col justify-between gap-8">{children}</div>
      <button
        type="button"
        aria-label="Toggle sidebar"
        title="Toggle sidebar"
        onClick={() =>
          setExpanded((current) =>
            current === null ? !window.matchMedia("(min-width:1024px)").matches : !current,
          )
        }
        className="flex min-h-11 items-center justify-center gap-2 rounded-[14px] text-faint transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      >
        <PanelLeft aria-hidden="true" className="size-5 shrink-0" />
        <span className="nav-copy text-xs font-semibold">Toggle sidebar</span>
      </button>
    </aside>
  );
}
