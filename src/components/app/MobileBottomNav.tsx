import React from "react";
import {
  CalendarCheck2,
  ListChecks,
  Plus,
  BarChart3,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface MobileBottomNavProps {
  activeTab: number;
  onTabChange: (tab: number) => void;
  onAddClick: () => void;
  embedded?: boolean;
}

export function MobileBottomNav({
  activeTab,
  onTabChange,
  onAddClick,
  embedded = false,
}: MobileBottomNavProps) {
  const navItemBase = embedded
    ? "flex flex-1 min-h-[48px] min-w-[48px] h-full flex-col items-center justify-center gap-0.5 rounded-full p-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember cursor-pointer"
    : "flex min-h-[48px] min-w-[48px] h-full flex-col items-center justify-center gap-0.5 rounded-full p-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember cursor-pointer";

  return (
    <nav
      aria-label="Mobile navigation"
      className={cn(
        !embedded && "md:hidden",
        embedded
          ? "z-30 flex h-[64px] items-center justify-between rounded-2xl border border-border/60 bg-surface px-1 shadow-sm sm:px-3 absolute inset-x-3.5 bottom-3.5"
          : "spark-floating-nav fixed left-1/2 z-30 grid h-[72px] w-[calc(100%-1rem)] max-w-lg -translate-x-1/2 grid-cols-5 items-center rounded-full border border-border/60 px-2 bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] sm:bottom-[calc(1rem+env(safe-area-inset-bottom,0px))]"
      )}
    >
      {/* 1. Today */}
      <Button
        variant="ghost"
        onClick={() => onTabChange(0)}
        aria-label="Today"
        aria-current={activeTab === 0 ? "page" : undefined}
        className={cn(
          navItemBase,
          activeTab === 0 ? "text-ember font-bold" : "text-faint hover:text-foreground"
        )}
      >
        <span className={cn("grid h-7 w-12 place-items-center rounded-full", activeTab === 0 && "bg-ember-soft")}>
          <CalendarCheck2 aria-hidden="true" className="size-5" strokeWidth={1.8} />
        </span>
        <span className="block w-full min-w-0 truncate px-0.5 text-center text-[11px] font-semibold">Today</span>
      </Button>

      {/* 2. Habits */}
      <Button
        variant="ghost"
        onClick={() => onTabChange(1)}
        aria-label="Habits"
        aria-current={activeTab === 1 ? "page" : undefined}
        className={cn(
          navItemBase,
          activeTab === 1 ? "text-ember font-bold" : "text-faint hover:text-foreground"
        )}
      >
        <span className={cn("grid h-7 w-12 place-items-center rounded-full", activeTab === 1 && "bg-ember-soft")}>
          <ListChecks aria-hidden="true" className="size-5" strokeWidth={1.8} />
        </span>
        <span className="block w-full min-w-0 truncate px-0.5 text-center text-[11px] font-semibold">Habits</span>
      </Button>

      {/* 3. Center Add (+) Button */}
      <Button
        variant="fab"
        size={embedded ? "fab" : "icon"}
        onClick={onAddClick}
        style={!embedded ? { width: 52, height: 52 } : undefined}
        className={cn(
          "min-h-[48px] min-w-[48px] shrink-0 rounded-full bg-ember text-white border border-ember/30 hover:brightness-110 active:scale-95 flex items-center justify-center p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember cursor-pointer [&_svg]:size-6",
          embedded ? "size-12 mx-1" : "spark-floating-create justify-self-center"
        )}
        aria-label="Add new habit, collection, or note"
      >
        <Plus aria-hidden="true" className="size-6 text-white" strokeWidth={2.5} />
      </Button>

      {/* 4. Progress */}
      <Button
        variant="ghost"
        onClick={() => onTabChange(2)}
        aria-label="Progress"
        aria-current={activeTab === 2 ? "page" : undefined}
        className={cn(
          navItemBase,
          activeTab === 2 ? "text-ember font-bold" : "text-faint hover:text-foreground"
        )}
      >
        <span className={cn("grid h-7 w-12 place-items-center rounded-full", activeTab === 2 && "bg-ember-soft")}>
          <BarChart3 aria-hidden="true" className="size-5" strokeWidth={1.8} />
        </span>
        <span className="block w-full min-w-0 truncate px-0.5 text-center text-[11px] font-semibold">Progress</span>
      </Button>

      {/* 5. Settings */}
      <Button
        variant="ghost"
        onClick={() => onTabChange(3)}
        aria-label="Settings"
        aria-current={activeTab === 3 ? "page" : undefined}
        className={cn(
          navItemBase,
          activeTab === 3 ? "text-ember font-bold" : "text-faint hover:text-foreground"
        )}
      >
        <span className={cn("grid h-7 w-12 place-items-center rounded-full", activeTab === 3 && "bg-ember-soft")}>
          <Settings aria-hidden="true" className="size-5" strokeWidth={1.8} />
        </span>
        <span className="block w-full min-w-0 truncate px-0.5 text-center text-[11px] font-semibold">Settings</span>
      </Button>
    </nav>
  );
}
