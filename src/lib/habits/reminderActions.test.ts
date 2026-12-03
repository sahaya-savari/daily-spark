import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { habitActions, STORAGE_KEYS } from "./store";
import { todayKey } from "./dates";
import type { Habit } from "./types";

describe("notification actions", () => {
  const now=new Date(2026,11,3,17);
  const day=todayKey(now);
  const saved=()=>JSON.parse(localStorage.getItem(STORAGE_KEYS.habits)!) as Habit[];
  beforeEach(()=>{vi.useFakeTimers();vi.setSystemTime(now);localStorage.clear();habitActions.clearAll();habitActions.updateSettings({rolloverHour:0});});
  afterEach(()=>vi.useRealTimers());
  it("snoozes exactly five minutes and ignores a duplicate tap",()=>{
    const h=habitActions.add({name:"Test",emoji:"T"});
    habitActions.handleReminderAction(h.id,day,now.getTime(),"snooze");
    const until=now.getTime()+300000;
    expect(saved()[0].snoozedUntil).toBe(until);
    vi.advanceTimersByTime(60000);
    habitActions.handleReminderAction(h.id,day,now.getTime(),"snooze");
    expect(saved()[0].snoozedUntil).toBe(until);
  });
  it("completes only the intended habit once and clears snooze",()=>{
    const h=habitActions.add({name:"Test",emoji:"T"});
    habitActions.add({name:"Keep",emoji:"K"});
    habitActions.snooze(h.id,now.getTime()+300000);
    habitActions.handleReminderAction(h.id,day,now.getTime(),"done");
    habitActions.handleReminderAction(h.id,day,now.getTime(),"done");
    expect(saved()[0].completedDates).toEqual([day]);
    expect(saved()[0].snoozedUntil).toBeUndefined();
    expect(saved()[1].completedDates).toEqual([]);
  });
  it("ignores stale/future actions and never fabricates quantity or avoidance progress",()=>{
    const h=habitActions.add({name:"Test",emoji:"T"});
    habitActions.handleReminderAction(h.id,"2026-12-02",now.getTime(),"done");
    habitActions.handleReminderAction(h.id,day,now.getTime()+1000,"done");
    expect(saved()[0].completedDates).toEqual([]);
    for(const kind of ["quantitative","avoid"] as const){
      const other=habitActions.add({name:kind,emoji:"T",kind});
      habitActions.handleReminderAction(other.id,day,now.getTime(),"done");
      expect(saved().find(item=>item.id===other.id)?.completedDates).toEqual([]);
    }
  });
});
