import { APP_VERSION } from "./appVersion";
vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn().mockResolvedValue(["macos", "aarch64"]) }));
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  checkForNativeOrDesktopUpdate,
  getInstalledAppVersion,
  compareSemver,
  dismissAppUpdate,
  UPDATE_STORAGE_KEYS,
} from "./updateCheck";

describe("updateCheck", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    Reflect.deleteProperty(window, "__TAURI_INTERNALS__");
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("compares semantic versions accurately", () => {
    expect(compareSemver("v1.0.2", "v1.0.1")).toBeGreaterThan(0);
    expect(compareSemver("2.0.0", "1.9.9")).toBeGreaterThan(0);
    expect(compareSemver("v1.0.2", "1.0.2")).toBe(0);
    expect(compareSemver("v1.0.1", "v1.0.2")).toBeLessThan(0);
  });

  it("returns available update when a newer GitHub release exists", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        tag_name: "v1.0.2",
        html_url: "https://github.com/sahaya-savari/daily-spark/releases/tag/v1.0.2",
        draft: false,
        prerelease: false,
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const update = await checkForNativeOrDesktopUpdate({
      currentBuildNumber: 0, currentVersion: "v1.0.1",
      now: 1000,
    });

    expect(update).toEqual({
      version: "v1.0.2",
      url: "https://github.com/sahaya-savari/daily-spark/releases/tag/v1.0.2",
    });
  });

  it("throttles network checks and respects dismissed versions", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        tag_name: "v2.0.0",
        html_url: "https://github.com/sahaya-savari/daily-spark/releases/tag/v2.0.0",
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const first = await checkForNativeOrDesktopUpdate({
      currentBuildNumber: 0, currentVersion: "v1.0.2",
      now: 1_000_000,
    });
    expect(first?.version).toBe("v2.0.0");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Second check within 24h uses cache without fetching
    const second = await checkForNativeOrDesktopUpdate({
      currentBuildNumber: 0, currentVersion: "v1.0.2",
      now: 1_000_000 + 60_000,
    });
    expect(second?.version).toBe("v2.0.0");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Dismissing hides it
    dismissAppUpdate("v2.0.0");
    expect(localStorage.getItem(UPDATE_STORAGE_KEYS.dismissedVersion)).toBe("v2.0.0");
    const afterDismiss = await checkForNativeOrDesktopUpdate({
      currentBuildNumber: 0, currentVersion: "v1.0.2",
      now: 1_000_000 + 120_000,
    });
    expect(afterDismiss).toBeNull();
  });

  it("fails silently when offline or fetch rejects", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network error")));
    const update = await checkForNativeOrDesktopUpdate({
      currentBuildNumber: 0, currentVersion: "v1.0.1",
      force: true,
    });
    expect(update).toBeNull();
  });
  it("manual checks show a dismissed newer release and provide its trusted platform asset", async () => {
    dismissAppUpdate("v9.0.0");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({
      tag_name: "v9.0.0", body: "Bug fixes and data-preserving upgrade", assets: [
        { name: "Daily-Spark-v9.0.0-linux.tar.gz", browser_download_url: "https://github.com/sahaya-savari/daily-spark/releases/download/v9.0.0/linux.tar.gz" },
        { name: "Daily-Spark-v9.0.0-windows.zip", browser_download_url: "https://github.com/sahaya-savari/daily-spark/releases/download/v9.0.0/windows.zip" },
      ],
    }) }));
    const update = await checkForNativeOrDesktopUpdate({ currentBuildNumber: 0, currentVersion: "1.0.0", force: true });
    expect(update?.version).toBe("v9.0.0");
    expect(update?.notes).toContain("Bug fixes");
    expect(update?.downloadUrl).toMatch(/^https:\/\/github.com\/sahaya-savari\/daily-spark\/releases\/download\//);
  });

  it("uses the compiled package version rather than published download labels", () => {
    expect(getInstalledAppVersion()).toBe(APP_VERSION);
  });

  it("uses the unified channel and chooses the matching Mac architecture", async () => {
    Object.defineProperty(window, "__TAURI_INTERNALS__", { value: {}, configurable: true });
    const assetBase = "https://github.com/sahaya-savari/daily-spark/releases/download/v1.0.1/";
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({
      tag_name: "v1.0.1", body: "<!-- daily-spark-build: 100005 -->", assets: [
        { name: "Daily-Spark-v1.0.1-macos-x64.dmg", browser_download_url: assetBase + "intel.dmg" },
        { name: "Daily-Spark-v1.0.1-macos-arm64.dmg", browser_download_url: assetBase + "arm.dmg" },
      ],
    }) });
    vi.stubGlobal("fetch", fetchMock);
    const update = await checkForNativeOrDesktopUpdate({ currentVersion: "1.1.0", currentBuildNumber: 100004, force: true });
    expect(fetchMock.mock.calls[0][0]).toContain("releases/latest");
    expect(update?.version).toBe("v1.0.1");
    expect(update?.buildNumber).toBe(100005);
    expect(update?.downloadUrl).toBe(assetBase + "arm.dmg");
  });
  it("does not offer older legacy binaries after the public version reset", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ok:true,json:async()=>({tag_name:"v1.1.0"})}));
    expect(await checkForNativeOrDesktopUpdate({force:true})).toBeNull();
  });
  it("does not offer a semantically higher version with an older internal build", async () => {
    vi.stubGlobal("fetch",vi.fn().mockResolvedValue({ok:true,json:async()=>({tag_name:"v9.0.0",body:"<!-- daily-spark-build: 100003 -->"})}));
    expect(await checkForNativeOrDesktopUpdate({force:true})).toBeNull();
  });
});
