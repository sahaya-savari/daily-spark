import { useMemo, useState } from "react";
import { addDays } from "@/lib/habits/dates";
import { dayRatio } from "@/lib/habits/logic";
import type { Habit, HabitCollection } from "@/lib/habits/types";
import { DotMatrixChart } from "@/components/charts/DotMatrixChart";
import { MiniTrendChart } from "@/components/charts/MiniTrendChart";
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

export function ProgressSummary({
  habits,
  collections,
  today,
  onOpenDay,
  embedded = false,
}: {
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

  const days = useMemo(
    () =>
      Array.from({ length: period.days }, (_, index) => {
        const day = addDays(today, index - period.days + 1);
        return { day, ...dayRatio(scopedHabits, day) };
      }),
    [period, scopedHabits, today],
  );

  const totals = days.reduce(
    (sum, day) => ({ done: sum.done + day.done, total: sum.total + day.total }),
    { done: 0, total: 0 },
  );
  const completionPct = totals.total ? Math.round((100 * totals.done) / totals.total) : 0;

  const buckets = Array.from({ length: Math.ceil(days.length / period.bucketSize) }, (_, index) => {
    const entries = days.slice(index * period.bucketSize, (index + 1) * period.bucketSize);
    return entries.reduce(
      (sum, day) => ({ ...sum, done: sum.done + day.done, total: sum.total + day.total }),
      { entries, done: 0, total: 0 },
    );
  });

  const normalizedValues = buckets.map((b) => (b.total ? b.done / b.total : 0));
  const openDay = (day: string) => onOpenDay(day, scope ? scopedHabits.map(({ id }) => id) : null);
  const detail = selectedBucket === null ? undefined : buckets[selectedBucket];

  return (
    <section
      aria-label="Completion summary"
      className="min-w-0 space-y-4 rounded-[22px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full bg-surface-soft p-1 border border-border">
          {periods.map(({ label: text }, index) => (
            <button
              key={text}
              type="button"
              aria-pressed={index === periodIndex}
              className={cn(
                "min-h-9 rounded-full px-4 text-xs font-semibold transition-colors cursor-pointer",
                index === periodIndex
                  ? "bg-ink text-surface"
                  : "text-ink-secondary hover:text-ink",
              )}
              onClick={() => {
                setPeriodIndex(index);
                setSelectedBucket(null);
              }}
            >
              {text}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <span className="sr-only">Show progress for</span>
          <select
            className="min-h-9 rounded-full border border-border bg-surface-soft px-3.5 text-xs font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            value={scope}
            onChange={(event) => {
              setScope(event.target.value);
              setSelectedBucket(null);
            }}
          >
            <option value="">All habits</option>
            {habits.length > 0 && (
              <optgroup label="Habits">
                {habits.map((habit) => (
                  <option key={habit.id} value={`habit:${habit.id}`}>
                    {habit.name}
                  </option>
                ))}
              </optgroup>
            )}
            {collections.length > 0 && (
              <optgroup label="Routines">
                {collections.map((collection) => (
                  <option key={collection.id} value={`routine:${collection.id}`}>
                    {collection.name}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </label>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-3xl font-bold tracking-tight text-ink">
            {totals.total ? `${completionPct}%` : "No scheduled habits"}
          </p>
          <p className="mt-0.5 text-sm text-faint">
            {totals.done} of {totals.total} opportunities completed
          </p>
        </div>
        {!embedded && (
          <div className="w-full sm:max-w-[260px]">
            <DotMatrixChart
              bars={normalizedValues}
              badgeLabel={totals.total ? `${completionPct}%` : undefined}
              highlight={completionPct >= 75}
              height={76}
              ariaLabel={`${period.label} completion dot matrix`}
            />
          </div>
        )}
      </div>

      {periodIndex === 0 && !embedded && (
        <div className="rounded-[18px] bg-surface-soft p-3.5">
          <MiniTrendChart
            values={normalizedValues}
            labels={buckets.map((b) => String(parseInt(b.entries[0]!.day.slice(8, 10), 10)))}
            ariaLabel="Weekly completion trend"
          />
        </div>
      )}

      <div
        className={cn(
          embedded ? "flex flex-wrap gap-2" : "grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-7",
        )}
        aria-label="Progress by date"
      >
        {buckets.map(({ entries, done, total }, index) => {
          const first = entries[0]!.day;
          const last = entries[entries.length - 1]!.day;
          const range = first === last ? label(first) : `${label(first)} - ${label(last)}`;
          const ratio = total ? Math.round((done / total) * 100) : 0;
          return (
            <button
              key={first}
              type="button"
              aria-pressed={index === selectedBucket}
              aria-label={`${range}: ${total ? `${done} of ${total} completed` : "Unscheduled"}`}
              className={cn(
                "min-h-14 min-w-0 rounded-[14px] border border-border bg-surface-soft px-2.5 py-2 text-left text-xs transition-colors hover:border-border-hi hover:bg-surface-muted cursor-pointer",
                index === selectedBucket && "ring-2 ring-ink",
              )}
              onClick={() => {
                if (first === last) openDay(first);
                else setSelectedBucket(index);
              }}
            >
              <span className="block truncate text-[11px] font-medium text-faint">{label(first)}</span>
              <span className="mt-0.5 block font-bold text-ink">{total ? `${done}/${total}` : "-"}</span>
              {!embedded && (
                <span aria-hidden="true" className="mt-1.5 block h-1 overflow-hidden rounded-full bg-surface-muted">
                  <span
                    className="block h-full rounded-full bg-orange transition-[width]"
                    style={{ width: `${ratio}%` }}
                  />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {detail && (
        <ul aria-label="Days in selected period" className="divide-y divide-divider rounded-[18px] bg-surface-soft px-3.5">
          {detail.entries.map(({ day, done, total }) => (
            <li key={day}>
              <button
                type="button"
                onClick={() => openDay(day)}
                className="flex min-h-11 w-full flex-wrap items-center justify-between gap-2 text-left text-sm cursor-pointer hover:text-ink"
              >
                <span className="font-semibold text-ink">{label(day)}</span>
                <span className="text-xs font-medium text-faint">
                  {total ? `${done} completed · ${total - done} missed` : "Unscheduled"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
