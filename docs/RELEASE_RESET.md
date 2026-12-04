# Daily Spark v1.0.1 release

Daily Spark v1.0.1 build 100015 is published on GitHub, GitLab, and both website hosts. The signed Android APK passed the in-place upgrade and reminder checks on the OPPO CPH2569. The F-Droid submission was updated and remains under review.

## Product version and internal build

`package.json` defines the product version. `release.config.json` tracks the increasing internal build number. The public build is **1.0.1 / 100015**. See `docs/NOTIFICATION_VERIFICATION.md` for the device checks. Run `npm run sync-version` to synchronize Android and Tauri/Cargo version fields.

Android application ID and existing signing keys are unchanged. Tauri identifier and profile locations are unchanged. Windows explicitly permits the public-version downgrade; actual in-place upgrade still needs verification. Mac/Linux package replacement must be tested with exported backups before claiming upgrade safety.

Old apps compare semantic versions and may not offer 1.0.1 automatically. Their users need a one-time manual download. New builds read the canonical GitHub release channel and the `<!-- daily-spark-build: 100015 -->` marker, comparing internal builds. They ignore legacy release metadata without a build number.

## Local packages

1. Run checks and `npm run sync-version`.
2. Android: `npm run build:android`, then build and verify the signed release APK using the existing private keystore. Never print signing secrets. Copy the verified universal APK into `release-desktop/Daily-Spark-v1.0.1.apk`.
3. Windows standard: `npm run build:desktop -- --bundles nsis --config src-tauri/tauri.standard.conf.json -- --locked`, then `node scripts/collect-desktop.js windows local`.
4. Windows offline: `npm run build:desktop -- --bundles nsis -- --locked`, then `node scripts/collect-desktop.js windows-offline local`.
5. Linux x86_64: build AppImage and DEB on Linux, then collect with `node scripts/collect-desktop.js linux x86_64-unknown-linux-gnu`.
6. Mac: build DMGs on macOS for ARM/Intel and collect with `macos-arm64 aarch64-apple-darwin` / `macos-x64 x86_64-apple-darwin`.
7. Run `npm run prepare:release`. It writes local asset sizes, SHA-256 values, source/dirty provenance and release notes. Missing artifacts and unverified signing remain explicit. It never publishes and never marks a candidate ready automatically.

The artifact-only workflow prepares the same candidate set when separately authorized to run remotely. Use the signed APK with the previous public certificate for direct downloads. The workflow also generates an unsigned APK for CI verification. A clean commit, verified matching signing certificates, full platform QA and signing/notarization status are required before promotion.

## Publication and historical cleanup

The public `v1.0.1` tag points to `234374d685fc8f116c8d7db0dd53356b3a161ec3` on both hosts. The previous release files, checksums, and metadata were archived before replacement. The old public release listings were removed after the new downloads passed verification. Historical tags remain available.

For future releases, verify every package against the candidate commit before publishing. Select the authorized release as latest, update the website links, and check the downloads on both hosts before removing superseded release entries. Record which historical download URLs will stop working.

`src/lib/publishedRelease.json` describes current downloads. Update it and static metadata from the verified unified manifest during publication. On GitLab, changes to release metadata on the default branch trigger mirroring. The mirror job checks for a stable GitHub release with the matching internal build number and verifies its checksums before upload.

## Security and QA limits

App Lock is a local interface guard, not encryption of stored habits. The legacy four-digit PIN uses an unsalted SHA-256 digest; do not describe it as cryptographic protection against filesystem access. Existing credentials are intentionally preserved here. Encrypted exports use the existing vault encryption. A separately reviewed credential-hardening migration is preferable to an untested lockout-prone change.

Do not infer OS/device verification from a build or test count. Record Android device availability, Windows installation/upgrade checks, Mac/Linux runtime checks, large-text/keyboard/screen-reader results and signing status in `WORK_PAUSED_STATUS.md`.
