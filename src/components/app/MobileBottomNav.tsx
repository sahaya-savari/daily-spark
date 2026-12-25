import {
  Home,
  ListChecks,
  BarChart3,
  Settings,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface MobileBottomNavProps {
  activeTab: number;
  onTabChange: (tab: number) => void;
  onAddClick: () => void;
  embedded?: boolean;
}

const NAV_ITEMS = [
  { id: 0, label: "Today", icon: Home },
  { id: 1, label: "Habits", icon: ListChecks },
  { id: 2, label: "Progress", icon: BarChart3 },
  { id: 3, label: "Settings", icon: Settings },
] as const;

/**
 * Siftix / Tuya signature floating pill navigation bar paired with
 * a separate circular charcoal "+" action button.
 */
export function MobileBottomNav({
  activeTab,
  onTabChange,
  onAddClick,
  embedded = false,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className={cn(
        !embedded && "md:hidden",
        embedded
          ? "absolute inset-x-4 bottom-3.5 z-30 flex items-center justify-center gap-3"
          : "fixed inset-x-4 z-30 mx-auto flex max-w-md items-center justify-center gap-3 bottom-[calc(0.875rem+env(safe-area-inset-bottom,0px))]",
      )}
    >
      <div className="flex h-[60px] flex-1 items-center justify-evenly rounded-full border border-border bg-surface px-2.5 shadow-[var(--shadow-nav)]">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const selected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              aria-label={label}
              aria-current={selected ? "page" : undefined}
              className={cn(
                "flex h-[44px] w-[52px] items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                  ? "bg-canvas text-ink"
                  : "text-faint-dim hover:bg-surface-soft hover:text-ink-secondary",
              )}
            >
              <Icon className="size-[22px]" strokeWidth={selected ? 2.2 : 1.9} aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onAddClick}
        aria-label="Add new habit, collection, or note"
        className="flex size-[60px] shrink-0 items-center justify-center rounded-full bg-ink text-surface shadow-[var(--shadow-nav)] transition-transform hover:opacity-92 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <Plus className="size-7" strokeWidth={2.3} aria-hidden="true" />
      </button>
    </nav>
  );
}
