import { APP_VERSION, APP_BUILD_NUMBER } from "./appVersion";

export const UPGRADE_KEYS = { version: "dailyspark_installed_version", checkpoint: "dailyspark_preupdate_checkpoint" } as const;
export interface UpgradeCheckpoint { version: 1; from: string; to: string; createdAt: string; values: Record<string, string>; }

/** Must succeed before a migration or user-initiated update can proceed. */
export function saveUpgradeCheckpoint(to: string): UpgradeCheckpoint {
  if (to === APP_VERSION) to = `${APP_VERSION}+build.${APP_BUILD_NUMBER}`;
  const values: Record<string, string> = {};
  for (let index = 0; index < localStorage.length; index++) {
    const key = localStorage.key(index);
    if (key === "streakflame_autobackup_history" || key === "streakflame_recovery_stash") continue;
    if (key && (key.startsWith("streakflame_") || key.startsWith("daily-spark-") || key.startsWith("daily_spark_"))) {
      const value = localStorage.getItem(key);
      if (value !== null) values[key] = value;
    }
  }
  const checkpoint: UpgradeCheckpoint = { version: 1, from: localStorage.getItem(UPGRADE_KEYS.version) ?? "previous installation", to, createdAt: new Date().toISOString(), values };
  const serialized = JSON.stringify(checkpoint);
  localStorage.setItem(UPGRADE_KEYS.checkpoint, serialized);
  if (localStorage.getItem(UPGRADE_KEYS.checkpoint) !== serialized) throw new Error("Recovery checkpoint could not be verified");
  return checkpoint;
}
export function checkpointBeforeVersionChange(): void {
  const previous = localStorage.getItem(UPGRADE_KEYS.version);
  const buildId = `${APP_VERSION}+build.${APP_BUILD_NUMBER}`;
  if (previous === buildId) return;
  const existing = readUpgradeCheckpoint();
  if (!existing || existing.to !== buildId) saveUpgradeCheckpoint(buildId);
  localStorage.setItem(UPGRADE_KEYS.version, buildId);
}
export function readUpgradeCheckpoint(): UpgradeCheckpoint | null {
  try {
    const value = JSON.parse(localStorage.getItem(UPGRADE_KEYS.checkpoint) ?? "null");
    return value?.version === 1 && typeof value.values === "object" && value.values !== null ? value : null;
  } catch { return null; }
}
/** Uses the existing backup preview and restore flow; no raw storage overwrite. */
export function checkpointBackupText(): string | null {
  const checkpoint = readUpgradeCheckpoint();
  if (!checkpoint) return null;
  const parse = (key: string, fallback: unknown) => checkpoint.values[key] ? JSON.parse(checkpoint.values[key]) : fallback;
  return JSON.stringify({ version: "1", app: "daily-spark", exportDate: checkpoint.createdAt, data: {
    streaks: parse("streakflame_streaks", []), settings: parse("streakflame_settings", {}),
    notes: parse("streakflame_notes", []), collections: parse("streakflame_collections", []),
  } });
}
