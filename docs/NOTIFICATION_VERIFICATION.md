# Android reminder update verification - 2026-12-03

The notification tests on this page were run on product **1.0.1**, internal build **100006**. The current local source candidate is **1.0.1 / 100015**. The candidate still needs a separate device check.

## Behavior

- Habit name, encouraging message, full-color app icon and ember accent use Android's standard notification layout.
- Boolean habits: **✓ Complete** and **Snooze 5 min**. Quantity/avoidance habits: **Open habit** and **Snooze 5 min**, so notification taps never invent quantities or avoidance progress.
- Snooze stores a target five minutes after the tap. Completion is idempotent, clears snooze, and rejects stale/future/not-due actions.
- Actions received while App Lock is locked wait until authentication succeeds.
- Wake-up delivery is independent of Do Not Disturb. The channel does not bypass DND; quiet-hour filtering remains in place.
- Preferences includes optional **Precise reminder timing / Timing settings**, opening Android's normal Alarms & reminders permission screen. No automatic special-access grant.
- The Android Local Notifications plugin documents that allow-while-idle alarms can fire only once per app per 9 minutes while in Doze. Exact-alarm access does not remove that OS throttle, so a five-minute snooze can be deferred.
- Settings diagnostics read the actual pending habit notification IDs and next plugin-reported schedule time. These indicate queued alarms, not guaranteed delivery time.

## Verified

Physical OPPO CPH2569: signed in-place update from installed1.0.3/build100003, original signing certificate matched, original four habits retained. Final installed APK hash matches the local candidate.

Actual expanded notification showed the brand icon, accent and both buttons. Snooze opened the app and scheduled a five-minute target. The final follow-up arrived with the screen off and woke the device. Complete changed the count1/5 to2/5, and the result survived reopening. Only the temporary `Reminder test Dec3` habit was checked in; its recurring reminder was disabled after verification. Main reminders and normal pending alarms remain enabled.

Final snooze tap:17:24:22.042; native target:17:29:22.042; notification observed posted by17:32:13. **OPPO delayed actual dispatch despite precise-alarm access. Five minutes is the requested target, not a guaranteed arrival time.** Battery Saver was off. Long idle, reboot and physical App Lock authentication were not tested. Two integration tests verify both actions wait for unlock and ignore duplicate callbacks.

Checks:537 tests across53 files, typecheck, lint, Android release build and JVM tests passed. No uninstall or data clear. Detailed local evidence: `.codex/notification-verification/action-results.json`; continuation status: root `WORK_PAUSED_STATUS.md`.

Verified build 100006 APK SHA-256: `87daeb402f7dfe9e0a346e5d6e29b526288fdaaeb36554cc63d742fee459c244`.
