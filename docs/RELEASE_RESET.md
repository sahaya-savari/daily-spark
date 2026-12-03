# Fresh v1.0.1 candidate - not published

This document is the current release procedure. Older roadmap claims are historical. Source changes are authorized to be pushed to GitHub and GitLab; deployments, release publication, public deletions and tag replacement are not authorized.

## Product version and internal build

`package.json` is the public product-version source. `release.config.json` carries the independent, monotonic internal build. Current local notification-update candidate: **1.0.1 / 100007**. This follow-up is not published; existing public build100004 assets are unchanged. Device verification in `docs/NOTIFICATION_VERIFICATION.md` covers build100006, not this candidate. Run `npm run sync-version` to synchronize Android and Tauri/Cargo versions. Do not derive versionCode from the public version again.

Android application ID and existing signing keys are unchanged. Tauri identifier and profile locations are unchanged. Windows explicitly permits the public-version downgrade; actual in-place upgrade still needs verification. Mac/Linux package replacement must be tested with exported backups before claiming upgrade safety.

Old apps compare semantic versions and may not offer 1.0.1 automatically. Their users need a one-time manual download. New builds read the canonical GitHub release channel and the `<!-- daily-spark-build: 100004 -->` marker, comparing internal builds. They ignore legacy release metadata without a build number rather than recommending an older binary with a larger public version.

## Local packages

1. Run checks and `npm run sync-version`.
2. Android: `npm run build:android`, then build and verify the signed release APK using the existing private keystore. Never print signing secrets. Copy the verified universal APK into `release-desktop/Daily-Spark-v1.0.1.apk`.
3. Windows standard: `npm run build:desktop -- --bundles nsis --config src-tauri/tauri.standard.conf.json -- --locked`, then `node scripts/collect-desktop.js windows local`.
4. Windows offline: `npm run build:desktop -- --bundles nsis -- --locked`, then `node scripts/collect-desktop.js windows-offline local`.
5. Linux x86_64: build AppImage and DEB on Linux, then collect with `node scripts/collect-desktop.js linux x86_64-unknown-linux-gnu`.
6. Mac: build DMGs on macOS for ARM/Intel and collect with `macos-arm64 aarch64-apple-darwin` / `macos-x64 x86_64-apple-darwin`.
7. Run `npm run prepare:release`. It writes local asset sizes, SHA-256 values, source/dirty provenance and release notes. Missing artifacts and unverified signing remain explicit. It never publishes and never marks a candidate ready automatically.

The artifact-only workflow prepares the same candidate set when separately authorized to run remotely. Its unsigned Android fallback is not an acceptable update for signed installations. A clean commit, verified matching signing certificates, full platform QA and signing/notarization status are required before promotion.

## Publication and historical cleanup - later authorized work

The existing public `v1.0.1` tag points at an older release. Before reusing it, preserve its commit reference, tag metadata, all historical assets, checksums and release descriptions in an owner-controlled recovery archive. Verify retrieval. Do not rewrite branch history or delete user data.

Once ALL candidate packages are verified from one source commit, prepare one matching GitHub/GitLab release and one published manifest. Publish only with explicit authorization, explicitly select it as latest despite the lower semantic version, update controlled links and verify checksums and live pages. Only then remove superseded public releases/assets and replace the collision tag as authorized. Record external old URLs that will stop working. No cleanup has been performed by the implementation scripts.

`src/lib/publishedRelease.json` continues to describe existing downloads until promotion is real. Never change it to advertise missing files. Update it and static metadata from the verified unified manifest during publication. GitLab publishing requires an explicit `PUBLISH_STABLE_RELEASE=true` switch; setting this switch is not itself authorization.

## Security and QA limits

App Lock is a local interface guard, not encryption of stored habits. The legacy four-digit PIN uses an unsalted SHA-256 digest; do not describe it as cryptographic protection against filesystem access. Existing credentials are intentionally preserved here. Encrypted exports use the existing vault encryption. A separately reviewed credential-hardening migration is preferable to an untested lockout-prone change.

Do not infer OS/device verification from a build or test count. Record Android device availability, Windows installation/upgrade checks, Mac/Linux runtime checks, large-text/keyboard/screen-reader results and signing status in `WORK_PAUSED_STATUS.md`.
