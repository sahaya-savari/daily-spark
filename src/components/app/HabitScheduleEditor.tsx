import { useState } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addDays } from "@/lib/habits/dates";
import { isHabitDueToday } from "@/lib/habits/logic";
import { changeSchedule, scheduleOn } from "@/lib/habits/schedule";
import { habitActions } from "@/lib/habits/store";
import type { Habit } from "@/lib/habits/types";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function HabitScheduleEditor({ habit, today }: { habit: Habit; today: string }) {
  const schedule = scheduleOn(habit, today);
  const scheduleSummary = schedule.frequencyType === "weekly_target"
    ? `${schedule.targetDaysPerWeek} days each week`
    : schedule.frequencyType === "specific_days"
      ? (schedule.customDays ?? []).map((day) => weekdays[day]).filter(Boolean).join(" · ") || "No weekdays selected"
      : "Every day";
  const [frequencyType, setFrequencyType] = useState(schedule.frequencyType ?? "daily");
  const [customDays, setCustomDays] = useState(schedule.customDays ?? []);
  const [targetDaysPerWeek, setTargetDaysPerWeek] = useState(schedule.targetDaysPerWeek ?? 1);
  const [saved, setSaved] = useState(false);
  const valid = frequencyType !== "specific_days" || customDays.length > 0;
  const choice = { frequencyType, customDays, targetDaysPerWeek };
  const preview = changeSchedule({ ...habit, isPaused: false }, choice, today);
  const dates = valid && frequencyType !== "weekly_target"
    ? Array.from({ length: 14 }, (_, index) => addDays(today, index))
        .filter((day) => isHabitDueToday(preview, day)).slice(0, 3)
    : [];

  return (
    <details className="group min-w-0 overflow-hidden rounded-2xl border border-border/50 bg-surface-2/50 transition-colors open:border-ember/35" onChange={() => setSaved(false)}>
      <summary className="flex min-h-[68px] cursor-pointer list-none items-center gap-3 p-3 [&::-webkit-details-marker]:hidden">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-ember/20 bg-ember-soft text-ember">
          <CalendarDays aria-hidden="true" className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-foreground">Schedule</span>
          <span className="block truncate text-xs text-muted-foreground">{scheduleSummary}</span>
        </span>
        <span className="text-xs font-semibold text-ember">Edit</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-border/40 p-3">
        <form className="space-y-3" onSubmit={(event) => {
          event.preventDefault();
          if (valid) {
            habitActions.updateSchedule(habit.id, choice);
            setSaved(true);
          }
        }}>
          <label className="block space-y-1 text-sm">
            <span>Frequency</span>
            <select className="block min-h-11 w-full rounded-xl border border-border bg-surface px-2" value={frequencyType} onChange={(event) => setFrequencyType(event.target.value as typeof frequencyType)}>
              <option value="daily">Every day</option>
              <option value="specific_days">Selected weekdays</option>
              <option value="weekly_target">Days per week</option>
            </select>
          </label>
          {frequencyType === "specific_days" && (
            <fieldset className="flex flex-wrap gap-2">
              <legend className="mb-1 text-sm">Days of the week</legend>
              {weekdays.map((day, index) => (
                <label key={day} className="flex min-h-11 items-center gap-2 rounded-lg border border-border px-2 text-sm">
                  <input type="checkbox" checked={customDays.includes(index)} onChange={(event) =>
                    setCustomDays(event.target.checked ? [...customDays, index] : customDays.filter((value) => value !== index))
                  } />
                  {day}
                </label>
              ))}
            </fieldset>
          )}
          {frequencyType === "weekly_target" && (
            <label className="flex flex-wrap items-center gap-2 text-sm">
              Target days
              <select className="min-h-11 rounded-xl border border-border bg-surface px-2" value={targetDaysPerWeek} onChange={(event) => setTargetDaysPerWeek(Number(event.target.value))}>
                {weekdays.map((_, index) => <option key={index} value={index + 1}>{index + 1}</option>)}
              </select>
            </label>
          )}
          <p className="break-words text-xs text-muted-foreground">
            Changes start today. Earlier days keep their previous schedule.
            {dates.length > 0 && ` Next dates: ${dates.join(", ")}.`}
          </p>
          <Button type="submit" disabled={!valid} className="min-h-11 w-full">Save schedule</Button>
          {saved && <p role="status" className="text-sm text-muted-foreground">Schedule saved.</p>}
        </form>
      </div>
    </details>
  );
}
