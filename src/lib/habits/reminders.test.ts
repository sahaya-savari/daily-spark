import { beforeEach, describe, expect, it, vi } from "vitest";
import { createHabit } from "./logic";
import { buildReminderSchedule, getPendingHabitReminderStatus, subtractReminderOffset } from "./reminders";

const { getPending, isNativePlatform } = vi.hoisted(() => ({
  getPending: vi.fn(),
  isNativePlatform: vi.fn(() => true),
}));

vi.mock("@capacitor/core", () => ({
  Capacitor: { isNativePlatform },
}));

vi.mock("@capacitor/local-notifications", () => ({
  LocalNotifications: { getPending },
}));

beforeEach(() => {
  getPending.mockReset();
  isNativePlatform.mockReturnValue(true);
});

describe("habit reminder scheduling", () => {
  it("reports the earliest actual pending habit reminder and excludes unrelated notifications", async () => {
    const now = new Date(2026, 10, 23, 15);
    const next = new Date(2026, 10, 23, 16);
    getPending.mockResolvedValue({
      notifications: [
        { id: 1000, schedule: { at: new Date(2026, 10, 23, 18) } },
        { id: 1001, schedule: { at: next.toISOString() } },
        { id: 2000, schedule: { at: new Date(2026, 10, 23, 15, 5) } },
        { id: 3000, schedule: { at: new Date(2026, 10, 23, 15, 10) } },
      ],
    });

    await expect(getPendingHabitReminderStatus(now)).resolves.toEqual({ count: 2, nextAt: next });
  });

  it("reports no next time when pending reminders have no future scheduled timestamp", async () => {
    getPending.mockResolvedValue({
      notifications: [{ id: 1000 }, { id: 1001, schedule: { at: "invalid" } }],
    });

    await expect(getPendingHabitReminderStatus(new Date(2026, 10, 23, 15))).resolves.toEqual({
      count: 2,
      nextAt: null,
    });
  });

  it("does not claim native pending reminders on web", async () => {
    isNativePlatform.mockReturnValue(false);

    await expect(getPendingHabitReminderStatus()).resolves.toBeNull();
    expect(getPending).not.toHaveBeenCalled();
  });

  it("subtracts offsets within the same day", () => {
    expect(subtractReminderOffset(20, 30, 15)).toEqual({ hour: 20, minute: 15 });
  });

  it("rolls pre-task reminders backward across midnight", () => {
    expect(subtractReminderOffset(0, 10, 15)).toEqual({ hour: 23, minute: 55 });
  });

  it("caps oversized offsets", () => {
    expect(subtractReminderOffset(12, 0, 500)).toEqual({ hour: 10, minute: 0 });
  });
});

describe("dated reminders", () => {
  const now = new Date(2026, 10, 23, 15);
  const settings = { enabled: true, defaultTime: "20:00", muteCompletedReminders: true };
  const habit = createHabit({ name: "Walk", emoji: "W", frequencyType: "specific_days", customDays: [1] }, "2026-11-23");

  it("silences a completed due day and restores it when the completion is undone", () => {
    const completed = { ...habit, completedDates: ["2026-11-23"] };
    expect(buildReminderSchedule([completed], settings, now).map((item) => item.extra.day)).toEqual(["2026-11-30"]);
    expect(buildReminderSchedule([habit], settings, now).map((item) => item.extra.day)).toEqual(["2026-11-23", "2026-11-30"]);
  });

  it("respects quiet hours crossing midnight and the logical date for early reminders", () => {
    const evening = new Date(2026, 10, 23, 23);
    const options = { ...settings, defaultTime: "01:00", rolloverHour: 3 };
    expect(buildReminderSchedule([habit], options, evening)[0].extra.day).toBe("2026-11-23");
    expect(buildReminderSchedule([habit], { ...options, quietHoursEnabled: true }, evening)).toEqual([]);
  });

  it("uses branded habit reminders and safe actions for each tracking type", () => {
    const boolean = buildReminderSchedule([habit], settings, now)[0];
    expect(boolean).toMatchObject({title:"Walk", iconColor:"#EC894C", largeIcon:"ic_reminder_brand", actionTypeId:"daily-spark-reminder"});
    for (const kind of ["quantitative", "avoid"] as const) {
      expect(buildReminderSchedule([{...habit,kind}], settings, now)[0].actionTypeId).toBe("daily-spark-snooze");
    }
  });

  it("schedules a snooze at its stored time without bringing back earlier reminders", () => {
    const snoozedUntil=now.getTime()+5*60*1000;
    const pending=buildReminderSchedule([{...habit,snoozedUntil}], settings, now);
    expect(pending[0].schedule?.at?.getTime()).toBe(snoozedUntil);
    expect(pending[0].body).toContain("snooze is over");
    expect(buildReminderSchedule([{...habit,snoozedUntil}], {...settings,respectDND:true}, now)[0].schedule?.allowWhileIdle).toBe(true);
    expect(pending.filter(item=>item.schedule?.at?.getTime()===snoozedUntil)).toHaveLength(1);
  });
});
