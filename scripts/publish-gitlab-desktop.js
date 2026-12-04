if (process.env.PUBLISH_STABLE_RELEASE !== "true") throw new Error("Publishing is disabled. Explicit stable-release authorization is required.");
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const { version } = JSON.parse(readFileSync("package.json", "utf8"));
const { buildNumber } = JSON.parse(readFileSync("release.config.json", "utf8"));
const tag = process.env.DESKTOP_RELEASE_TAG ?? `v${version}`;
if (tag !== `v${version}` && tag !== `desktop-v${version}`) throw new Error("Release tag does not match product version");
const api = `${process.env.CI_API_V4_URL}/projects/${process.env.CI_PROJECT_ID}`;
const headers = { "JOB-TOKEN": process.env.CI_JOB_TOKEN };
if (!headers["JOB-TOKEN"]) throw new Error("Run this publisher inside GitLab CI");
async function checkedFetch(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`${options?.method ?? "GET"} ${url}: ${response.status}`);
  return response;
}
const github = "https://api.github.com/repos/sahaya-savari/daily-spark";
const release = await (await checkedFetch(`${github}/releases/tags/${tag}`)).json();
if (release.draft || release.prerelease) throw new Error("Only published stable releases can be mirrored");
if (!Number.isSafeInteger(buildNumber) || !release.body?.includes(`<!-- daily-spark-build: ${buildNumber} -->`)) {
  throw new Error("The GitHub release does not match this source build");
}
const packageVersion = `${version}-build.${buildNumber}`;
const expected = ["windows-x64-setup.exe", "windows-x64-offline-setup.exe", "linux-x86_64.AppImage", "linux-amd64.deb", "macos-arm64.dmg", "macos-x64.dmg"]
  .map((suffix) => `Daily-Spark-v${version}-${suffix}`);
expected.push(`Daily-Spark-v${version}.apk`);
const existing = await fetch(`${api}/releases/${tag}`, { headers });
let existingLinks = [];
if (existing.ok) {
  const current = await existing.json();
  existingLinks = current.assets?.links ?? [];
  if (expected.every((name) => existingLinks.some((link) =>
    link.name === name && link.url.endsWith(`/${packageVersion}/${name}`)))) {
    console.log(`GitLab already mirrors all desktop packages for ${tag}`);
    process.exit(0);
  }
} else if (existing.status !== 404) {
  throw new Error(`Cannot inspect GitLab release: ${existing.status}`);
}
const checksums = new Map();
const checksumAssets = release.assets.filter((asset) => /^SHA256SUMS(?:-[a-z0-9-]+)?\.txt$/.test(asset.name));
for (const asset of checksumAssets) {
  const text = await (await checkedFetch(asset.browser_download_url)).text();
  for (const line of text.trim().split("\n")) {
    const match = line.match(/^([a-f0-9]{64})\s+(.+)$/);
    if (!match) throw new Error("Invalid release checksum file");
    checksums.set(match[2], match[1]);
  }
}
const links = [];
for (const filename of [...expected, ...checksumAssets.map((asset) => asset.name)]) {
  const asset = release.assets.find((item) => item.name === filename);
  if (!asset) throw new Error(`Missing GitHub release asset: ${filename}`);
  const bytes = Buffer.from(await (await checkedFetch(asset.browser_download_url)).arrayBuffer());
  if (expected.includes(filename) && createHash("sha256").update(bytes).digest("hex") !== checksums.get(filename)) {
    throw new Error(`Checksum mismatch: ${filename}`);
  }
  const url = `${api}/packages/generic/daily-spark/${packageVersion}/${filename}`;
  await checkedFetch(url, { method: "PUT", headers, body: bytes });
  links.push({ name: filename, url, link_type: "package" });
  console.log(`Mirrored and verified ${filename} (${bytes.length} bytes)`);
}
const tagRef = await (await checkedFetch(`${github}/git/ref/tags/${tag}`)).json();
const body = {
  name: `Daily Spark v${version}`,
  description: readFileSync("docs/DESKTOP_RELEASE.md", "utf8"),
  ...(existing.ok ? {} : { tag_name: tag, ref: tagRef.object.sha, assets: { links } }),
};
await checkedFetch(existing.ok ? `${api}/releases/${tag}` : `${api}/releases`, {
  method: existing.ok ? "PUT" : "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(body),
});
if (existing.ok) {
  for (const link of links) {
    const previous = existingLinks.find(({ name }) => name === link.name);
    if (previous?.url === link.url) continue;
    const endpoint = `${api}/releases/${tag}/assets/links`;
    await checkedFetch(previous ? `${endpoint}/${previous.id}` : endpoint, {
      method: previous ? "PUT" : "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify(link),
    });
  }
}
console.log(`GitLab desktop release ready: ${tag}`);
