import { describe, expect, it } from "vitest";
import { resolveTodayLayout, SIMPLE_TODAY_LAYOUT, captureTodayLayout } from "./todayLayout";
import { DEFAULT_SETTINGS } from "./types";

describe("Today layout compatibility", () => {
  it("gives a fresh installation the simpler preset", () => {
    expect(resolveTodayLayout({}, false)).toEqual(SIMPLE_TODAY_LAYOUT);
  });
  it("keeps legacy effective defaults when flags were absent", () => {
    expect(resolveTodayLayout({}, true)).toMatchObject({ todayShowNextUp:true, todayShowWeeklyRhythm:true, todayCompletedDisplay:"show" });
  });
  it("preserves explicit choices, extra settings and records independently", () => {
    const settings = {todayShowNextUp:false,todayShowWeeklyRhythm:true,themeMode:"minimal" as const,rolloverHour:3};
    expect(resolveTodayLayout(settings,true)).toMatchObject(settings);
    expect(captureTodayLayout({...DEFAULT_SETTINGS,...settings})).not.toHaveProperty("themeMode");
    expect(captureTodayLayout({...DEFAULT_SETTINGS,...settings})).not.toHaveProperty("rolloverHour");
  });
});
