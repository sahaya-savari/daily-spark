Daily Spark desktop 1.1.0 opens in its own application window and runs the tracker from bundled, offline assets. No browser launcher, Python server, or Daily Spark account is required.

- Windows 10/11 x64: download the `windows-x64-setup.exe` installer. It includes the WebView2 offline installer and installs for the current user.
- Linux x86_64: use the `.deb` on Debian/Ubuntu, or make the `.AppImage` executable and open it. The AppImage may require your distribution's FUSE compatibility package.
- macOS 11 or newer: choose `macos-arm64.dmg` for Apple Silicon or `macos-x64.dmg` for Intel, then drag Daily Spark into Applications.

The desktop workspace includes sidebar navigation, a habit library, a separate Today summary column, progress and settings. Use Ctrl/Cmd+K to search, Alt+1–4 (Cmd+1–4 on Mac) to navigate, and N to create a habit outside text fields. The app remembers its window position and focuses the existing window when opened again.

Habits are stored in the app's local profile, separate from the website and older browser launchers. To move existing data, export a Full Backup from the old app or browser and import it in desktop Settings. Export a backup before moving between installations. Native Save dialogs support backups, CSV/TSV, Markdown, encrypted vaults and milestone images.

Desktop reminders while the app is closed and Android home-screen widgets are not included in this desktop release. Core tracking, schedules, notes, focus tools and local backup remain available offline. Checking for updates requires an internet connection; no update is installed automatically.

These builds are unsigned. Windows may show SmartScreen, and macOS builds are not notarized by Apple. They must not be described as signed or notarized releases. Use the matching SHA256SUMS file to verify download integrity.
