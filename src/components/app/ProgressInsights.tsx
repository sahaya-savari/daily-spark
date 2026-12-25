import { useMemo, useState } from "react";
import type { Habit } from "@/lib/habits/types";
import { predictNextHabit } from "@/lib/habits/markovPredictor";
import { generateFrictionDiagnostics } from "@/lib/habits/bottleneckDetector";
import { generateArchaeologyReport } from "@/lib/habits/archaeology";

function InsightContents({ habits, today, lastHabitId }: { habits: Habit[]; today: string; lastHabitId: string | null }) {
  const report = useMemo(() => generateArchaeologyReport(habits), [habits]);
  const friction = useMemo(() => generateFrictionDiagnostics(habits, today), [habits, today]);
  const suggestion = useMemo(
    () => (lastHabitId ? predictNextHabit(lastHabitId, habits, today) : null),
    [lastHabitId, habits, today],
  );
  return (
    <div className="min-w-0 space-y-4 pb-4 text-sm">
      <dl className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="min-w-0 rounded-[16px] bg-surface-soft p-3.5">
          <dt className="text-xs font-medium text-faint">Lifetime check-ins</dt>
          <dd className="mt-0.5 text-2xl font-bold tracking-tight text-ink">{report.totalLifetimeCompletions}</dd>
        </div>
        <div className="min-w-0 rounded-[16px] bg-surface-soft p-3.5">
          <dt className="text-xs font-medium text-faint">Longest streak</dt>
          <dd className="mt-0.5 text-2xl font-bold tracking-tight text-ink">{report.longestRun?.streakLength ?? 0} days</dd>
        </div>
      </dl>
      {report.longestRun && (
        <p className="break-words text-ink-secondary [overflow-wrap:anywhere]">
          <strong className="text-ink">{report.longestRun.habitName}</strong>: {report.longestRun.startDate} to {report.longestRun.endDate}
        </p>
      )}
      {suggestion && (
        <p className="break-words rounded-[16px] bg-orange-soft px-3.5 py-2.5 text-ink [overflow-wrap:anywhere]">
          Suggested next: <strong>{suggestion.habitName}</strong>. {suggestion.reason}
        </p>
      )}
      {friction.length > 0 ? (
        <ul className="min-w-0 space-y-2.5">
          {friction.map((item, index) => (
            <li
              key={`${item.habitId}-${item.type}-${index}`}
              className="min-w-0 space-y-1 rounded-[18px] bg-surface-soft p-3.5"
            >
              <p className="break-words font-semibold text-ink [overflow-wrap:anywhere]">
                {item.habitName}: {item.title}
              </p>
              <p className="break-words text-xs text-ink-secondary [overflow-wrap:anywhere]">{item.detail}</p>
              <p className="break-words text-xs font-medium text-ink [overflow-wrap:anywhere]">{item.recommendation}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-faint">More recorded history will help reveal useful patterns.</p>
      )}
    </div>
  );
}

export function ProgressInsights(props: { habits: Habit[]; today: string; lastHabitId: string | null }) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className="min-w-0 rounded-[22px] border border-border bg-surface px-5 shadow-[var(--shadow-card)]"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="flex min-h-14 min-w-0 cursor-pointer flex-wrap items-baseline gap-x-2 gap-y-1 py-4 font-bold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        Insights <span className="text-xs font-normal text-faint">History and patterns</span>
      </summary>
      {open && <InsightContents {...props} />}
    </details>
  );
}
