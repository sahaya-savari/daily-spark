import fs from "node:fs";
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const release = JSON.parse(fs.readFileSync("release.config.json", "utf8"));
if (!/^\d+\.\d+\.\d+$/.test(pkg.version) || !Number.isSafeInteger(release.buildNumber) || release.buildNumber <= 100003) {
  throw new Error("A valid product version and increasing internal build number are required");
}
const gradlePath = "android/app/build.gradle";
let gradle = fs.readFileSync(gradlePath, "utf8");
const installedCode = Number(gradle.match(/versionCode\s+(\d+)/)?.[1]);
if (release.buildNumber < installedCode) throw new Error("Internal Android build number cannot decrease");
gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${release.buildNumber}`)
  .replace(/versionName\s+"[^"]+"/, `versionName "${pkg.version}"`);
fs.writeFileSync(gradlePath, gradle);
const configPath = "src-tauri/tauri.conf.json";
const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
config.version = pkg.version;
fs.writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`);
for (const file of ["src-tauri/Cargo.toml", "src-tauri/Cargo.lock"]) {
  let contents = fs.readFileSync(file, "utf8");
  contents = file.endsWith(".toml") ? contents.replace(/version = "[^"]+"/, `version = "${pkg.version}"`)
    : contents.replace(/(name = "daily-spark"\r?\n)version = "[^"]+"/, `$1version = "${pkg.version}"`);
  fs.writeFileSync(file, contents);
}
console.log(`Candidate ${pkg.version}, internal build ${release.buildNumber}; published download labels unchanged.`);
