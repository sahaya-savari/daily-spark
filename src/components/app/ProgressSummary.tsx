import { useMemo, useState } from "react";
import { addDays } from "@/lib/habits/dates";
import { dayRatio } from "@/lib/habits/logic";
import type { Habit, HabitCollection } from "@/lib/habits/types";
import { cn } from "@/lib/utils";

const periods = [
  { label: "Week", days: 7, bucketSize: 1 },
  { label: "Month", days: 30, bucketSize: 5 },
  { label: "Year", days: 365, bucketSize: 31 },
] as const;
const dateLabel = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", timeZone: "UTC" });

function label(day: string) {
  return dateLabel.format(new Date(`${day}T12:00:00Z`));
}

export function ProgressSummary({ habits, collections, today, onOpenDay, embedded = false }: {
  habits: Habit[];
  collections: HabitCollection[];
  today: string;
  onOpenDay: (day: string, habitIds: string[] | null) => void;
  embedded?: boolean;
}) {
  const [periodIndex, setPeriodIndex] = useState(0);
  const [scope, setScope] = useState("");
  const [selectedBucket, setSelectedBucket] = useState<number | null>(null);
  const period = periods[periodIndex] ?? periods[0];
  const scopedHabits = useMemo(() => {
    if (scope.startsWith("habit:")) return habits.filter((habit) => habit.id === scope.slice(6));
    if (scope.startsWith("routine:")) {
      const ids = new Set(collections.find((collection) => collection.id === scope.slice(8))?.habitIds);
      return habits.filter((habit) => ids.has(habit.id));
    }
    return habits;
  }, [habits, collections, scope]);
  const days = useMemo(() => Array.from({ length: period.days }, (_, index) => {
    const day = addDays(today, index - period.days + 1);
    return { day, ...dayRatio(scopedHabits, day) };
  }), [period, scopedHabits, today]);
  const totals = days.reduce((sum, day) => ({ done: sum.done + day.done, total: sum.total + day.total }), { done: 0, total: 0 });
  const buckets = Array.from({ length: Math.ceil(days.length / period.bucketSize) }, (_, index) => {
    const entries = days.slice(index * period.bucketSize, (index + 1) * period.bucketSize);
    return entries.reduce(
      (sum, day) => ({ ...sum, done: sum.done + day.done, total: sum.total + day.total }),
      { entries, done: 0, total: 0 },
    );
  });
  const openDay = (day: string) => onOpenDay(day, scope ? scopedHabits.map(({ id }) => id) : null);
  const detail = selectedBucket === null ? undefined : buckets[selectedBucket];

  return (
    <section aria-label="Completion summary" className="spark-panel min-w-0 space-y-4 rounded-3xl border border-border bg-surface p-4">
      <div className={cn(
        embedded ? "flex flex-wrap gap-2" : "spark-segmented flex w-fit max-w-full flex-wrap rounded-2xl border",
      )}>
        {periods.map(({ label: text }, index) => (
          <button key={text} type="button" aria-pressed={index === periodIndex}
            className={cn(
              embedded
                ? "min-h-11 rounded-xl border border-border px-3 text-sm font-semibold"
                : "rounded-xl px-3 text-sm font-semibold",
              index === periodIndex
                ? embedded ? "border-ember bg-surface-2 text-ember" : "text-ember"
                : "text-muted-foreground",
            )}
            onClick={() => { setPeriodIndex(index); setSelectedBucket(null); }}>{text}</button>
        ))}
      </div>
      <label className="block min-w-0 space-y-1 text-sm">
        <span>Show progress for</span>
        <select className="block min-h-11 w-full rounded-xl border border-border bg-surface-2 px-2" value={scope} onChange={(event) => { setScope(event.target.value); setSelectedBucket(null); }}>
          <option value="">All habits</option>
          {habits.length > 0 && <optgroup label="Habits">{habits.map((habit) => <option key={habit.id} value={`habit:${habit.id}`}>{habit.name}</option>)}</optgroup>}
          {collections.length > 0 && <optgroup label="Routines">{collections.map((collection) => <option key={collection.id} value={`routine:${collection.id}`}>{collection.name}</option>)}</optgroup>}
        </select>
      </label>
      <div>
        <p className="text-2xl font-bold text-ember">{totals.total ? `${Math.round(100 * totals.done / totals.total)}%` : "No scheduled habits"}</p>
        <p className="text-sm text-muted-foreground">{totals.done} of {totals.total} opportunities completed</p>
      </div>
      <div className={cn(
        embedded ? "flex flex-wrap gap-2" : "grid grid-cols-4 gap-2 sm:grid-cols-7 lg:grid-cols-12",
      )} aria-label="Progress by date">
        {buckets.map(({ entries, done, total }, index) => {
          const first = entries[0].day;
          const last = entries[entries.length - 1].day;
          const range = first === last ? label(first) : `${label(first)} – ${label(last)}`;
          return (
            <button key={first} type="button" aria-pressed={index === selectedBucket}
              aria-label={`${range}: ${total ? `${done} of ${total} completed` : "Unscheduled"}`}
              className={cn(
                embedded
                  ? "min-h-11 min-w-11 rounded-lg border border-border px-2 py-1 text-xs"
                  : "min-h-16 min-w-0 rounded-xl border border-border/70 bg-surface/70 px-2 py-2 text-left text-xs transition-colors hover:border-ember/40 hover:bg-surface-2",
                done > 0 && (embedded ? "bg-ember/15 text-ember" : "text-ember"),
                index === selectedBucket && "ring-2 ring-ember",
              )}
              onClick={() => { if (first === last) openDay(first); else setSelectedBucket(index); }}>
              <span className="block">{label(first)}</span>
              <span className={cn("block", !embedded && "mt-0.5 font-semibold")}>{total ? `${done}/${total}` : "-"}</span>
              {!embedded && <span aria-hidden="true" className="mt-1.5 block h-1 overflow-hidden rounded-full bg-surface-2">
                <span className="block h-full rounded-full bg-ember transition-[width]" style={{ width: `${total ? Math.round((done / total) * 100) : 0}%` }} />
              </span>}
            </button>
          );
        })}
      </div>
      {detail && (
        <ul aria-label="Days in selected period" className="divide-y divide-border">
          {detail.entries.map(({ day, done, total }) => (
            <li key={day}>
              <button type="button" onClick={() => openDay(day)} className="flex min-h-11 w-full flex-wrap items-center justify-between gap-2 text-left text-sm">
                <span>{label(day)}</span>
                <span className="text-muted-foreground">{total ? `${done} completed · ${total - done} missed` : "Unscheduled"}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
