import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks=vi.hoisted(()=>({native:vi.fn(),write:vi.fn(),share:vi.fn()}));
vi.mock("@capacitor/core",()=>({Capacitor:{isNativePlatform:mocks.native}}));
vi.mock("@capacitor/filesystem",()=>({Filesystem:{writeFile:mocks.write},Directory:{Cache:"CACHE"},Encoding:{UTF8:"utf8"}}));
vi.mock("@capacitor/share",()=>({Share:{share:mocks.share}}));
import { exportTextFile } from "./exportFile";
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
