import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

const [platform, target] = process.argv.slice(2);
const { version } = JSON.parse(readFileSync("src-tauri/tauri.conf.json", "utf8"));
const bundle = target === "local" ? join("src-tauri", "target", "release", "bundle") : join("src-tauri", "target", target, "release", "bundle");
const definitions = {
  windows: [["nsis", ".exe", "windows-x64-setup.exe"]],
  "windows-offline": [["nsis", ".exe", "windows-x64-offline-setup.exe"]],
  linux: [["appimage", ".AppImage", "linux-x86_64.AppImage"], ["deb", ".deb", "linux-amd64.deb"]],
  "macos-arm64": [["dmg", ".dmg", "macos-arm64.dmg"]],
  "macos-x64": [["dmg", ".dmg", "macos-x64.dmg"]],
};
if (!definitions[platform]) throw new Error("Unknown desktop platform");
mkdirSync("release-desktop", { recursive: true });
const checksums = [];
const versionPattern = new RegExp(`(?:^|[^0-9])${version.replace(/\./g, "\\.")}(?:[^0-9]|$)`);
for (const [directory, extension, suffix] of definitions[platform]) {
  const files = readdirSync(join(bundle, directory)).filter((name) => name.endsWith(extension) && versionPattern.test(name));
  if (files.length !== 1) throw new Error(`Expected exactly one ${extension} bundle, found ${files.length}`);
  const filename = `Daily-Spark-v${version}-${suffix}`;
  const destination = join("release-desktop", filename);
  copyFileSync(join(bundle, directory, files[0]), destination);
  checksums.push(`${createHash("sha256").update(readFileSync(destination)).digest("hex")}  ${filename}`);
}
writeFileSync(join("release-desktop", `SHA256SUMS-${platform}.txt`), `${checksums.join("\n")}\n`);
