import { beforeEach, describe, expect, it, vi } from "vitest";
import { checkpointBackupText, checkpointBeforeVersionChange, readUpgradeCheckpoint, saveUpgradeCheckpoint, UPGRADE_KEYS } from "./upgradeSafety";
import { APP_VERSION } from "./appVersion";

describe("upgrade recovery", () => {
  beforeEach(() => { localStorage.clear(); vi.restoreAllMocks(); });
  it("captures habits, notes and preferences before first updated startup without changing them", () => {
    localStorage.setItem("streakflame_streaks", '[{"id":"existing","name":"Read"}]');
    localStorage.setItem("streakflame_notes", '[{"id":"note","text":"Keep me"}]');
    localStorage.setItem("streakflame_settings", '{"rolloverHour":3}');
    localStorage.setItem("streakflame_autobackup_history", '[{"large":"existing rolling backup"}]');
    localStorage.setItem(UPGRADE_KEYS.version, "0.9.0");
    checkpointBeforeVersionChange();
    expect(readUpgradeCheckpoint()?.from).toBe("0.9.0");
    expect(readUpgradeCheckpoint()?.values).not.toHaveProperty("streakflame_autobackup_history");
    expect(JSON.parse(checkpointBackupText()!).version).toBe("1");
    expect(JSON.parse(checkpointBackupText()!).data).toEqual({ streaks: [{id:"existing",name:"Read"}], notes:[{id:"note",text:"Keep me"}], settings:{rolloverHour:3}, collections:[] });
    expect(localStorage.getItem("streakflame_settings")).toBe('{"rolloverHour":3}');
  });
  it("does not replace the pre-update checkpoint with post-update edits on relaunch", () => {
    localStorage.setItem("streakflame_streaks", "[]");
    saveUpgradeCheckpoint(APP_VERSION);
    const before = localStorage.getItem(UPGRADE_KEYS.checkpoint);
    localStorage.setItem("streakflame_streaks", '[{"id":"new"}]');
    checkpointBeforeVersionChange(); checkpointBeforeVersionChange();
    expect(localStorage.getItem(UPGRADE_KEYS.checkpoint)).toBe(before);
  });
  it("fails before version advancement if the checkpoint cannot be saved", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("quota"); });
    expect(() => checkpointBeforeVersionChange()).toThrow("quota");
    expect(localStorage.getItem(UPGRADE_KEYS.version)).toBeNull();
  });
});
