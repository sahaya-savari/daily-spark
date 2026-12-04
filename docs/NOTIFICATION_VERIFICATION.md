# Android reminder update verification - 2026-12-03

## Build 100015 device verification on 2026-12-04

Daily Spark **1.0.1 / 100015** installed in place over **1.0.4 / 100013** on the OPPO CPH2569. The installed APK matched the staged SHA-256 `4156fd0747e542d38c1add265fd781eb8d81575caca773528673a3bbd382a3a7`. All five existing habits remained.

- A temporary habit reminder was scheduled for 08:47 IST and observed by 08:48:13. Android posted it with the ember accent, Complete, and Snooze 5 min.
- Snooze dismissed the notification and scheduled the follow-up for 08:53:38. The follow-up was observed by 08:55:35. Android delivered it after the five-minute target.
- Complete marked only the temporary habit as done. The app still showed the check-in after reopening. The temporary habit was deleted, and Today returned to 0 of 5 completed.
- Phone checks covered all seven Settings sections, navigation, the habit form and preview, check-in and undo, Routines, Notes, Progress Calendar, and reminder diagnostics. Widget pinning, app lock authentication, and encrypted restore were outside this device pass.

The behavior and older evidence below include build **100006**. Publishing is on hold until the owner explicitly requests it.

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
