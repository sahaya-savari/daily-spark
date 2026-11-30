import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createStreakBackup } from "./backupCreator";
import { inspectBackup, isDoneOn, completeToday } from "./logic";
import { habitActions, STORAGE_KEYS } from "./store";
import { noteActions, NOTES_STORAGE_KEY } from "./notes";

const now = new Date(2026, 5, 1, 12);
const row = {id:"creator-one",name:"Snapshot",days:150};
describe("streak backup creator", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(now); localStorage.clear(); });
  afterEach(() => {vi.useRealTimers();vi.unstubAllEnvs();});
  it.each([1,150,10000])("generates %i real completed days with today pending", days => {
    const result=createStreakBackup([{...row,days}],{now});
    const imported=inspectBackup(result.json,result.referenceDay).parsed.habits[0];
    expect(imported.completedDates).toHaveLength(days);
    expect(new Set(imported.completedDates).size).toBe(days);
    expect(imported.currentStreak).toBe(days);
    expect(imported.bestStreak).toBe(days);
    expect(imported.lastCompletedDate).toBe("2026-05-31");
    expect(isDoneOn(imported,"2026-06-01")).toBe(false);
    expect(completeToday(imported,"2026-06-01").currentStreak).toBe(days+1);
  });
  it("handles leap dates and the app's day rollover", () => {
    const result=createStreakBackup([{...row,days:2}],{now:new Date(2024,2,1,1),rolloverHour:3});
    expect(result.referenceDay).toBe("2024-02-29");
    expect(result.backup.data.streaks[0].completedDates).toEqual(["2024-02-27","2024-02-28"]);
    expect(result.backup.data.settings.rolloverHour).toBe(3);
  });
  it("keeps repeated names separate using stable IDs and optional reminders", () => {
    const input=[row,{...row,id:"creator-two",reminderTime:"09:30"}];
    const a=createStreakBackup(input,{now}),b=createStreakBackup(input,{now});
    expect(a.backup.data.streaks.map(h=>h.id)).toEqual(b.backup.data.streaks.map(h=>h.id));
    expect(a.backup.data.streaks[1]).toMatchObject({reminderEnabled:true,reminderTime:"09:30"});
    expect(a.backup.data.streaks[1].completionTimes).toBeUndefined();
  });
  it.each([0,-1,1.5,10001,NaN])("rejects invalid count %s", days => {
    expect(()=>createStreakBackup([{...row,days}],{now})).toThrow(/whole number/);
  });
  it("rejects empty names, duplicate IDs, invalid times and too many rows", () => {
    expect(()=>createStreakBackup([{...row,name:"  "}])).toThrow(/name/);
    expect(()=>createStreakBackup([row,row])).toThrow(/unique/);
    expect(()=>createStreakBackup([{...row,reminderTime:"25:99"}])).toThrow(/time/);
    expect(()=>createStreakBackup(Array.from({length:51},(_,i)=>({...row,id:String(i)})))).toThrow(/50/);
  });
  it("does not write to the website app's records", () => {
    localStorage.setItem(STORAGE_KEYS.habits,'[{"id":"private"}]');
    const before=JSON.stringify({...localStorage});
    createStreakBackup([row],{now});
    expect(JSON.stringify({...localStorage})).toBe(before);
  });
  it("imports 150, reaches 151, survives reload and does not duplicate on Merge", async () => {
    habitActions.clearAll();
    habitActions.add({name:"Existing habit",emoji:"E"});
    habitActions.updateSettings({themeMode:"minimal",rolloverHour:0});
    const note={id:"note",title:"Keep",content:"Private note",createdAt:"2026-01-01",updatedAt:"2026-01-01",pinned:false};
    noteActions.addNote(note);
    const result=createStreakBackup([row],{now});
    const parsed=inspectBackup(result.json,result.referenceDay).parsed;
    habitActions.restoreBackup(parsed,"merge");
    habitActions.restoreBackup(parsed,"merge");
    const saved=JSON.parse(localStorage.getItem(STORAGE_KEYS.habits)!);
    expect(saved).toHaveLength(2);
    expect(saved.find((h:{id:string})=>h.id===row.id).currentStreak).toBe(150);
    habitActions.toggleToday(row.id);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.habits)!).find((h:{id:string})=>h.id===row.id).currentStreak).toBe(151);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.settings)!).themeMode).toBe("minimal");
    vi.resetModules();
    const reloaded=await import("./store");
    reloaded.habitActions.updateSettings({rolloverHour:0});
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.habits)!).find((h:{id:string})=>h.id===row.id).currentStreak).toBe(151);
    expect(localStorage.getItem(NOTES_STORAGE_KEY)).toContain("Private note");
  });
});
