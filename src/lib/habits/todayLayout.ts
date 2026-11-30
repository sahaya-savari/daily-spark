import type { HabitSettings } from "./types";

export const SIMPLE_TODAY_LAYOUT = {
  todayLayoutVersion: 1,
  todayShowNextUp: false,
  todayShowWeeklyRhythm: false,
  todayShowRoutines: true,
  todayPlannerEnabled: false,
  todayCompletedDisplay: "last",
} as const;

const LEGACY_TODAY_LAYOUT = {
  todayShowNextUp: true,
  todayShowWeeklyRhythm: true,
  todayShowRoutines: true,
  todayPlannerEnabled: false,
  todayCompletedDisplay: "show",
} as const;

export const TODAY_LAYOUT_KEYS = Object.keys(SIMPLE_TODAY_LAYOUT) as (keyof typeof SIMPLE_TODAY_LAYOUT)[];

/** Resolve old missing flags before applying the new-install defaults. No records are changed. */
export function resolveTodayLayout(settings: Partial<HabitSettings>, existingInstallation: boolean): Partial<HabitSettings> {
  if (settings.todayLayoutVersion === 1) return settings;
  return {
    ...(existingInstallation ? LEGACY_TODAY_LAYOUT : SIMPLE_TODAY_LAYOUT),
    ...settings,
    todayLayoutVersion: 1,
  };
}

export function captureTodayLayout(settings: HabitSettings): Partial<HabitSettings> {
  return Object.fromEntries(TODAY_LAYOUT_KEYS.map(key => [key, settings[key]]));
}
