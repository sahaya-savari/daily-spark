import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const { version } = JSON.parse(fs.readFileSync("package.json", "utf8"));
const config = JSON.parse(fs.readFileSync("release.config.json", "utf8"));
const dir = path.resolve(process.argv[2] ?? "release-desktop");
fs.mkdirSync(dir, {recursive:true});
let verification = null;
const verificationPath = path.join(dir, "VERIFICATION.json");
if (fs.existsSync(verificationPath)) verification = JSON.parse(fs.readFileSync(verificationPath, "utf8"));
const definitions = [
  ["android","universal","apk"],
  ["windows","x64","windows-x64-setup.exe"],
  ["windows-offline","x64","windows-x64-offline-setup.exe"],
  ["linux","x86_64","linux-x86_64.AppImage"],
  ["linux-deb","amd64","linux-amd64.deb"],
  ["macos","arm64","macos-arm64.dmg"],
  ["macos","x64","macos-x64.dmg"],
];
const assets = definitions.map(([platform,architecture,suffix]) => {
  const filename = suffix === "apk" ? `Daily-Spark-v${version}.apk` : `Daily-Spark-v${version}-${suffix}`;
  const file=path.join(dir,filename);
  const available=fs.existsSync(file);
  return {platform,architecture,filename,available,sizeBytes:available?fs.statSync(file).size:null,
    sha256:available?createHash("sha256").update(fs.readFileSync(file)).digest("hex"):null,
    signingStatus:"not-verified",published:false,
    plannedGithubUrl:`https://github.com/sahaya-savari/daily-spark/releases/download/v${version}/${filename}`,
    plannedGitlabUrl:`https://gitlab.com/api/v4/projects/88371373/packages/generic/daily-spark/${version}-build.${config.buildNumber}/${filename}`};
});
const dirty=Boolean(execFileSync("git",["status","--porcelain"],{encoding:"utf8"}).trim());
const androidAsset = assets.find(asset => asset.platform === "android");
if (androidAsset?.available && verification?.version === version && verification?.buildNumber === config.buildNumber
  && verification.android?.signatureVerified === true && verification.android?.certificateMatchesPreviousPublicApk === true
  && verification.android?.apkSha256 === androidAsset.sha256) {
  androidAsset.signingStatus = "verified-matches-previous-apk";
  androidAsset.signingCertificateSha256 = verification.android.certificateSha256;
}
const manifest={schemaVersion:1,version,buildNumber:config.buildNumber,tag:`v${version}`,status:"candidate",published:false,
  sourceCommit:execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),sourceHasLocalChanges:dirty,
  allPackagesAvailable:assets.every(asset=>asset.available),readyToPublish:false,assets};
fs.writeFileSync(path.join(dir,"release-manifest.json"),JSON.stringify(manifest,null,2)+"\n");
fs.writeFileSync(path.join(dir,"SHA256SUMS.txt"),assets.filter(asset=>asset.available).map(asset=>`${asset.sha256}  ${asset.filename}`).join("\n")+"\n");
fs.writeFileSync(path.join(dir,"RELEASE_NOTES.md"),`# Daily Spark v${version} - LOCAL CANDIDATE\n\n<!-- daily-spark-build: ${config.buildNumber} -->\n\nPublic version reset; internal build ${config.buildNumber}. Existing pre-reset apps may need a one-time manual update. Preserve Android signing/application ID and desktop profile. Do not uninstall or clear data to install this candidate.\n\nAll platforms must pass the accepted release checklist before stable promotion. Signing, device QA and matching source-commit provenance must be verified separately. No remote action is performed by this script.\n`);
console.log(`Local manifest prepared: ${assets.filter(asset=>asset.available).length}/${assets.length} packages available; published=false, readyToPublish=false.`);
