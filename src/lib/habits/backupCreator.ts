import { addDays, lastNDays, todayKey, isValidKey } from "./dates";
import { buildBackup, createHabit, refresh, inspectBackup, inspectBackupSandbox } from "./logic";
import { DEFAULT_SETTINGS } from "./types";

export interface StreakDraft {
  id: string;
  name: string;
  days: number;
  reminderTime?: string;
}
export interface BackupCreatorOptions { now?: Date; rolloverHour?: number; }

/** Pure: does not read/write app storage, upload data, or change the installed app. */
export function createStreakBackup(rows: StreakDraft[], options: BackupCreatorOptions = {}) {
  const now = options.now ?? new Date();
  const rolloverHour = options.rolloverHour ?? 0;
  if (!Number.isFinite(now.valueOf()) || !Number.isInteger(rolloverHour) || rolloverHour < 0 || rolloverHour > 23) throw new Error("Choose a valid date and day-start hour.");
  if (!rows.length || rows.length > 50) throw new Error("Add between 1 and 50 streaks.");
  if (new Set(rows.map(row => row.id)).size !== rows.length) throw new Error("Every streak needs a unique ID.");
  const referenceDay = todayKey(now, rolloverHour);
  const lastDay = addDays(referenceDay, -1);
  const habits = rows.map((row, index) => {
    const name = row.name.trim();
    if (!row.id.trim() || !name) throw new Error(`Streak ${index + 1}: enter a name.`);
    if (!Number.isInteger(row.days) || row.days < 1 || row.days > 10000) throw new Error(`Streak ${index + 1}: enter a whole number from 1 to 10,000 days.`);
    if (row.reminderTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(row.reminderTime)) throw new Error(`Streak ${index + 1}: choose a valid reminder time.`);
    const dates = lastNDays(lastDay, row.days);
    if (dates.some(date => !isValidKey(date))) throw new Error("The generated date range is invalid.");
    return refresh({
      ...createHabit({ id:row.id, name, emoji:"🔥", icon:"fire", kind:"boolean", frequencyType:"daily", createdAt:dates[0], orderIndex:index }, referenceDay),
      completedDates: dates,
      ...(row.reminderTime ? {reminderEnabled:true,reminderTime:row.reminderTime} : {reminderEnabled:false}),
    }, referenceDay);
  });
  const backup = buildBackup(habits, {...DEFAULT_SETTINGS,rolloverHour}, now);
  const json = JSON.stringify(backup, null, 2);
  const sandbox = inspectBackupSandbox(json);
  const inspected = inspectBackup(json, referenceDay);
  if (!sandbox.valid || inspected.parsed.habits.length !== rows.length || inspected.parsed.habits.some((habit, index) => habit.currentStreak !== rows[index].days)) {
    throw new Error("The backup did not pass the app's import checks.");
  }
  return { backup, json, referenceDay, filename:`Daily-Spark-streak-backup-${referenceDay}.json` };
}
