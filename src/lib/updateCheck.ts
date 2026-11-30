import { APP_VERSION, APP_BUILD_NUMBER } from "./appVersion";
import { Capacitor } from "@capacitor/core";
import { SITE } from "@/lib/site";

export const UPDATE_STORAGE_KEYS = {
  lastCheck: "dailyspark_last_update_check",
  dismissedVersion: "dailyspark_dismissed_update_version",
  cachedRelease: "dailyspark_cached_latest_release",
} as const;

export interface AvailableUpdate {
  version: string;
  url: string;
  notes?: string;
  downloadUrl?: string;
  buildNumber?: number;
}

const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours
const FETCH_TIMEOUT_MS = 5000;
const GITHUB_LATEST_RELEASE_API =
  "https://api.github.com/repos/sahaya-savari/daily-spark/releases/latest";

/** Parse a version string like "v1.0.2" or "1.0.2" into numeric [major, minor, patch]. */
export function parseSemver(raw: string): [number, number, number] | null {
  const cleaned = raw.trim().replace(/^v/i, "").split("-")[0];
  if (!/^\d+(\.\d+){0,2}$/.test(cleaned)) return null;
  const parts = cleaned.split(".").map((part) => Number.parseInt(part, 10));
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
}

/** Return > 0 if `a > b`, < 0 if `a < b`, 0 if equal. */
export function compareSemver(a: string, b: string): number {
  const parsedA = parseSemver(a);
  const parsedB = parseSemver(b);
  if (!parsedA || !parsedB) return 0;
  for (let i = 0; i < 3; i += 1) {
    if (parsedA[i] !== parsedB[i]) {
      return parsedA[i] - parsedB[i];
    }
  }
  return 0;
}

export function isTauriDesktop(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function isNativeOrDesktop(): boolean {
  return Capacitor.isNativePlatform() || isTauriDesktop() || (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("launcher") === "desktop");
}

export function getInstalledAppVersion(): string {
  return APP_VERSION;
}

export function dismissAppUpdate(version: string, buildNumber?: number): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(UPDATE_STORAGE_KEYS.dismissedVersion, buildNumber === undefined ? version : `${version}@${buildNumber}`);
  } catch {
    /* ignore storage quota errors */
  }
}

function readCachedRelease(): AvailableUpdate | null {
  try {
    const raw = localStorage.getItem(UPDATE_STORAGE_KEYS.cachedRelease);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AvailableUpdate>;
    if (typeof parsed.version === "string" && typeof parsed.url === "string") {
      return { version: parsed.version, url: parsed.url, ...(Number.isSafeInteger(parsed.buildNumber) ? { buildNumber: parsed.buildNumber } : {}), ...(typeof parsed.notes === "string" ? { notes: parsed.notes } : {}), ...(typeof parsed.downloadUrl === "string" ? { downloadUrl: parsed.downloadUrl } : {}) };
    }
  } catch {
    /* ignore */
  }
  return null;
}

function toAvailableIfNewer(
  release: AvailableUpdate | null,
  currentVersion: string,
  force = false,
  currentBuildNumber = APP_BUILD_NUMBER,
): AvailableUpdate | null {
  if (!release) return null;
  if (release.buildNumber !== undefined) {
    if (release.buildNumber <= currentBuildNumber) return null;
  } else if (currentBuildNumber >= 100004 || compareSemver(release.version, currentVersion) <= 0) return null;
  try {
    const dismissed = localStorage.getItem(UPDATE_STORAGE_KEYS.dismissedVersion);
    if (!force && dismissed === (release.buildNumber === undefined ? release.version : `${release.version}@${release.buildNumber}`)) return null;
  } catch {
    /* ignore */
  }
  return release;
}

/**
 * Check GitHub Releases for a newer native/desktop build.
 * Throttled to once every 24h and fails silently when offline.
 */
export async function checkForNativeOrDesktopUpdate(options?: {
  currentVersion?: string;
  currentBuildNumber?: number;
  force?: boolean;
  now?: number;
}): Promise<AvailableUpdate | null> {
  if (typeof window === "undefined") return null;
  const currentVersion = options?.currentVersion ?? getInstalledAppVersion();
  const currentBuildNumber = options?.currentBuildNumber ?? APP_BUILD_NUMBER;
  const now = options?.now ?? Date.now();

  if (!options?.force) {
    try {
      const lastCheckRaw = localStorage.getItem(UPDATE_STORAGE_KEYS.lastCheck);
      if (lastCheckRaw !== null) {
        const lastCheck = Number.parseInt(lastCheckRaw, 10);
        if (Number.isFinite(lastCheck) && now - lastCheck < CHECK_INTERVAL_MS) {
          return toAvailableIfNewer(readCachedRelease(), currentVersion, options?.force, currentBuildNumber);
        }
      }
    } catch {
      /* ignore */
    }
  }

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return toAvailableIfNewer(readCachedRelease(), currentVersion, options?.force, currentBuildNumber);
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const desktop = isTauriDesktop();
    const response = await fetch(GITHUB_LATEST_RELEASE_API, {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal,
    });
    if (!response.ok) return null;

    type Release = {
      tag_name?: unknown;
      html_url?: unknown;
      draft?: unknown;
      prerelease?: unknown;
      body?: unknown;
      assets?: { name: string; browser_download_url: string }[];
    };
    const payload = await response.json();
    const data: Release | undefined = payload;
    if (!data) return null;
    if (data.draft === true || data.prerelease === true) return null;
    if (typeof data.tag_name !== "string") return null;

    const release: AvailableUpdate = {
      version: data.tag_name.trim().replace(/^desktop-/, ""),
      url:
        typeof data.html_url === "string" && data.html_url.startsWith("https://")
          ? data.html_url
          : SITE.releases,
    };

    if (typeof data.body === "string" && data.body.trim()) release.notes = data.body.slice(0, 12000);
    const buildMatch = typeof data.body === "string" ? data.body.match(/<!--\s*daily-spark-build:\s*(\d+)\s*-->/) : null;
    if (buildMatch && Number.isSafeInteger(Number(buildMatch[1])) && Number(buildMatch[1]) > 0) release.buildNumber = Number(buildMatch[1]);
    const platform = Capacitor.getPlatform();
    const agent = navigator.userAgent;
    let pattern = platform === "android" ? /(?:universal.*\.apk$|Daily-Spark.*\.apk$)/i : /Windows/i.test(agent) ? /windows.*\.(?:zip|msi|exe)$/i : /Mac/i.test(agent) ? /\.(?:dmg|app\.tar\.gz)$/i : /linux.*\.(?:tar\.gz|deb|AppImage)$/i;
    if (desktop) {
      const { invoke } = await import("@tauri-apps/api/core");
      const [os, arch] = await invoke<[string, string]>("desktop_platform");
      pattern = os === "windows" ? /windows-x64-(?:standard-)?setup\.exe$/i : os === "macos"
        ? (arch === "aarch64" ? /macos-arm64\.dmg$/i : /macos-x64\.dmg$/i)
        : /linux-x86_64\.AppImage$/i;
    }
    const asset = Array.isArray(data.assets) ? data.assets.find(asset => pattern.test(asset.name) && asset.browser_download_url.startsWith("https://github.com/sahaya-savari/daily-spark/releases/download/")) : undefined;
    if (asset) release.downloadUrl = asset.browser_download_url;

    try {
      localStorage.setItem(UPDATE_STORAGE_KEYS.lastCheck, String(now));
      localStorage.setItem(UPDATE_STORAGE_KEYS.cachedRelease, JSON.stringify(release));
    } catch {
      /* ignore */
    }

    return toAvailableIfNewer(release, currentVersion, options?.force, currentBuildNumber);
  } catch {
    return toAvailableIfNewer(readCachedRelease(), currentVersion, options?.force, currentBuildNumber);
  } finally {
    window.clearTimeout(timeoutId);
  }
}
