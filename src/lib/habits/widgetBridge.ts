import { Capacitor, registerPlugin } from "@capacitor/core";
import { isLockEnabled } from "./lock";
import { todayKey, addDays } from "./dates";
import { overallStreak, isDoneOn, isHabitDueToday, currentStreak } from "./logic";
import type { Habit, HabitSettings } from "./types";

export type WidgetKind = "today" | "streak" | "heatmap";

export interface WidgetAction { id: string; habitId: string; day: string; kind: string; }
interface WidgetRefreshPlugin {
  writeSnapshot(options: { data: string }): Promise<void>;
  pendingActions(): Promise<{ actions: WidgetAction[] }>;
  acknowledge(options: { ids: string[] }): Promise<void>;
  requestPin(options: { kind: WidgetKind }): Promise<{ requested: boolean }>;
  refresh(): Promise<{ refreshed: boolean }>;
}

export const WidgetRefresh = registerPlugin<WidgetRefreshPlugin>("WidgetRefresh");

/**
 * Shared Storage Bridge for Android Home-Screen Widgets.
 * Updates context.filesDir/widget_habits.json via Capacitor Filesystem bridge.
 * 100% offline-first, $0 server cost.
 */
let snapshotWrites = Promise.resolve(false);
export function syncWidgetData(habits: Habit[], settings?: HabitSettings): Promise<boolean> {
  if (Capacitor.getPlatform() !== "android") return Promise.resolve(false);
  snapshotWrites = snapshotWrites.catch(() => false).then(() => writeWidgetData(habits, settings));
  return snapshotWrites;
}
async function writeWidgetData(habits: Habit[], settings?: HabitSettings): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;

  try {
    const today = todayKey(new Date(), settings?.rolloverHour);
    const streak = overallStreak(habits, today);

    // Top pending habits for TodayWidget (max 3)
    const pendingHabits = habits
      .filter((h) => !h.archivedAt && !h.isPaused && isHabitDueToday(h, today) && !isDoneOn(h, today))
      .map((h) => ({
        id: h.id,
        name: h.name,
        kind: h.kind || "boolean",
        emoji: h.emoji || "⚡",
      }));

    // 70-day consistency grid (10 columns x 7 days) for HeatmapWidget
    const recentHeatLevels: number[] = [];
    const activeHabits = habits.filter((h) => !h.archivedAt);
    const totalActive = Math.max(1, activeHabits.length);

    for (let i = 69; i >= 0; i--) {
      const d = addDays(today, -i);
      let doneCount = 0;
      for (const h of activeHabits) {
        if (isDoneOn(h, d)) {
          doneCount++;
        }
      }
      const ratio = doneCount / totalActive;
      let level = 0;
      if (doneCount > 0) {
        if (ratio >= 1.0) level = 4;
        else if (ratio >= 0.65) level = 3;
        else if (ratio >= 0.35) level = 2;
        else level = 1;
      }
      recentHeatLevels.push(level);
    }

    const expires = new Date();
    expires.setHours(settings?.rolloverHour ?? 0, 0, 0, 0);
    if (expires.getTime() <= Date.now()) expires.setDate(expires.getDate() + 1);
    const payload = JSON.stringify({
      schemaVersion: 2,
      rolloverHour: settings?.rolloverHour ?? 0,
      habits: habits.map(h => ({ id: h.id, name: h.name, emoji: h.emoji, kind: h.kind, createdAt: h.createdAt,
        archivedAt: h.archivedAt, isPaused: h.isPaused, frequencyType: h.frequencyType, customDays: h.customDays,
        targetDaysPerWeek: h.targetDaysPerWeek, scheduleHistory: h.scheduleHistory, completedDates: h.completedDates, relapses: h.relapses?.map(r => ({ date: r.date })) })),
      day: today,
      expiresAt: expires.getTime(),
      lockEnabled: isLockEnabled(),
      overallStreak: streak,
      streakAfterCompletion: habits.some(h => h.completedDates.includes(today)) ? streak : currentStreak([...new Set([...habits.flatMap(h => h.completedDates), today])], today),
      completedToday: activeHabits.filter(h => isDoneOn(h, today)).length,
      totalActive: activeHabits.length,
      themeMode: settings?.themeMode || "classic",
      pendingHabits,
      recentHeatLevels,
    });

    await WidgetRefresh.writeSnapshot({ data: payload });
    return (await WidgetRefresh.refresh()).refreshed;
  } catch (err) {
    // Graceful fallback for environments where filesystem isn't accessible
    console.debug("[widgetBridge] syncWidgetData skipped", err);
    return false;
  }
}
