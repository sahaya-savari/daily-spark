import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks=vi.hoisted(()=>({native:vi.fn(),write:vi.fn(),share:vi.fn(),save:vi.fn(),desktopWrite:vi.fn()}));
vi.mock("@tauri-apps/plugin-dialog",()=>({save:mocks.save}));
vi.mock("@tauri-apps/plugin-fs",()=>({writeFile:mocks.desktopWrite}));
vi.mock("@capacitor/core",()=>({Capacitor:{isNativePlatform:mocks.native}}));
vi.mock("@capacitor/filesystem",()=>({Filesystem:{writeFile:mocks.write},Directory:{Cache:"CACHE"},Encoding:{UTF8:"utf8"}}));
vi.mock("@capacitor/share",()=>({Share:{share:mocks.share}}));
import { exportTextFile, saveDesktopFile } from "./exportFile";
describe("native file exports",()=>{
 beforeEach(()=>{vi.clearAllMocks();mocks.native.mockReturnValue(true);mocks.write.mockResolvedValue({uri:"file:///cache/backup.json"});mocks.share.mockResolvedValue({});});
 it("shares a real UTF-8 file attachment with a safe filename",async()=>{
  await exportTextFile('{"data":[]}',"backup.json","application/json","Backup");
  expect(mocks.write).toHaveBeenCalledWith({path:"backup.json",data:'{"data":[]}',directory:"CACHE",encoding:"utf8"});
  expect(mocks.share).toHaveBeenCalledWith({title:"Backup",files:["file:///cache/backup.json"],dialogTitle:"Save Daily Spark export"});
  expect(mocks.share.mock.calls[0][0]).not.toHaveProperty("text");
 });
 it("does not open sharing after a failed write",async()=>{
  mocks.write.mockRejectedValueOnce(new Error("disk full"));
  await expect(exportTextFile("data","backup.json","application/json","Backup")).rejects.toThrow("disk full");
  expect(mocks.share).not.toHaveBeenCalled();
 });
 it("propagates a cancelled share rather than falling back to an unreliable WebView download",async()=>{
  mocks.share.mockRejectedValueOnce(new Error("cancelled"));
  await expect(exportTextFile("data","backup.json","application/json","Backup")).rejects.toThrow("cancelled");
  expect(mocks.write).toHaveBeenCalledTimes(1);
 });
});

describe("desktop export safety", () => {
 beforeEach(()=>{vi.clearAllMocks();});
 it("writes only to the path selected by the user", async()=>{
  mocks.save.mockResolvedValue("D:/Backups/habits.json");
  mocks.desktopWrite.mockResolvedValue(undefined);
  const bytes=new TextEncoder().encode('{"habits":[]}');
  await saveDesktopFile(bytes,"backup.json");
  expect(mocks.desktopWrite).toHaveBeenCalledWith("D:/Backups/habits.json",bytes);
 });
 it("does not write or report success after cancellation",async()=>{
  mocks.save.mockResolvedValue(null);
  await expect(saveDesktopFile(new Uint8Array(),"backup.json")).rejects.toThrow("Save cancelled");
  expect(mocks.desktopWrite).not.toHaveBeenCalled();
 });
 it("propagates disk errors to the backup UI",async()=>{
  mocks.save.mockResolvedValue("D:/Backups/habits.json");
  mocks.desktopWrite.mockRejectedValueOnce(new Error("disk full"));
  await expect(saveDesktopFile(new Uint8Array(),"backup.json")).rejects.toThrow("disk full");
 });
});
