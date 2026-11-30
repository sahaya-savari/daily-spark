import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { isTauriDesktop } from "./updateCheck";

export async function saveDesktopFile(bytes: Uint8Array, filename: string): Promise<void> {
  const [{ save }, { writeFile }] = await Promise.all([
    import("@tauri-apps/plugin-dialog"), import("@tauri-apps/plugin-fs"),
  ]);
  const path = await save({ defaultPath: filename, title: "Save Daily Spark export" });
  if (!path) throw new Error("Save cancelled");
  await writeFile(path, bytes);
}

/** Native exports must be actual file attachments, not text-only share payloads or WebView blob URLs. */
export async function exportTextFile(text: string, filename: string, mime: string, title: string): Promise<void> {
  const safeName = filename.replace(/[^a-zA-Z0-9_.-]/g, "_");
  if (!safeName || safeName === "." || safeName === "..") throw new Error("Invalid export filename");
  if (isTauriDesktop()) {
    await saveDesktopFile(new TextEncoder().encode(text), safeName);
    return;
  }
  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({ path: safeName, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title, files: [uri], dialogTitle: "Save Daily Spark export" });
    return;
  }
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  try {
    const link = document.createElement("a"); link.href = url; link.download = safeName; link.click();
  } finally { window.setTimeout(() => URL.revokeObjectURL(url), 1000); }
}
