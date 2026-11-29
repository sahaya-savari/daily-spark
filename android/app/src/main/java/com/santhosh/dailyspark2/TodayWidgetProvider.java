package com.santhosh.dailyspark2;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.nio.charset.StandardCharsets;

public class TodayWidgetProvider extends AppWidgetProvider {

    public static final String ACTION_CHECKIN_HABIT = "com.santhosh.dailyspark2.ACTION_CHECKIN_HABIT";
    public static final String ACTION_REFRESH = "com.santhosh.dailyspark2.WIDGET_ROLLOVER";
    public static final String EXTRA_HABIT_ID = "extra_habit_id";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        scheduleRollover(context);
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int id, android.os.Bundle options) {
        updateWidget(context, manager, id);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (ACTION_REFRESH.equals(intent.getAction()) || Intent.ACTION_TIME_CHANGED.equals(intent.getAction()) || Intent.ACTION_TIMEZONE_CHANGED.equals(intent.getAction()) || Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) {
            updateAllWidgets(context); StreakWidgetProvider.updateAllWidgets(context); HeatmapWidgetProvider.updateAllWidgets(context); scheduleRollover(context);
        }
        if (ACTION_CHECKIN_HABIT.equals(intent.getAction())) {
            try {
                JSONObject snapshot = WidgetActions.snapshot(context);
                if (snapshot.optBoolean("lockEnabled", true)) return;
                WidgetActions.enqueue(context, intent);
                // A tap on an old day refreshes the launcher even when the dated action is rejected.
                updateAllWidgets(context); StreakWidgetProvider.updateAllWidgets(context); HeatmapWidgetProvider.updateAllWidgets(context);
            } catch (Exception ignored) { }

        }
    }

    static void scheduleRollover(Context context) {
        try {
            JSONObject data=WidgetActions.effectiveSnapshot(context);
            Intent intent=new Intent(context,TodayWidgetProvider.class).setAction(ACTION_REFRESH);
            PendingIntent pending=PendingIntent.getBroadcast(context,9001,intent,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
            android.app.AlarmManager alarms=(android.app.AlarmManager)context.getSystemService(Context.ALARM_SERVICE);
            alarms.set(android.app.AlarmManager.RTC_WAKEUP, data.optLong("expiresAt"), pending);
        } catch(Exception ignored) { }
    }
    public static void updateAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, TodayWidgetProvider.class));
        for (int id : ids) {
            updateWidget(context, manager, id);
        }
    }

    private static void updateWidget(Context context, AppWidgetManager manager, int appWidgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_today);
        int height = manager.getAppWidgetOptions(appWidgetId).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 200);
        int visibleRows = Math.max(1, Math.min(3, (height - 64) / 44));
        WidgetThemePalette palette = WidgetThemePalette.forMode("classic");

        // Click on widget opens app
        Intent openApp = new Intent(context, MainActivity.class);
        PendingIntent pendingOpen = PendingIntent.getActivity(
                context,
                0,
                openApp,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_today_container, pendingOpen);

        // Read habits from widget_habits.json in filesDir
        try {
            File file = new File(context.getFilesDir(), "widget_habits.json");
            if (file.exists()) {
                FileInputStream fis = new FileInputStream(file);
                byte[] data = new byte[(int) file.length()];
                int read = fis.read(data);
                fis.close();

                if (read > 0) {
                    JSONObject json = WidgetActions.effectiveSnapshot(context);
                    palette = WidgetThemePalette.forMode(json.optString("themeMode", "classic"));
                    int overallStreak = json.optInt("overallStreak", 0);
                    views.setTextViewText(R.id.widget_today_streak_badge, "🔥 " + overallStreak);

                    JSONArray pendingList = json.optJSONArray("pendingHabits");
                    boolean expired = System.currentTimeMillis() >= json.optLong("expiresAt");
                    if (expired) {
                        views.setTextViewText(R.id.widget_today_subtitle, "Day rolled over - tap to sync");
                    } else if (pendingList != null && pendingList.length() > 0) {
                        int count = pendingList.length();
                        views.setTextViewText(R.id.widget_today_subtitle, count + (count == 1 ? " habit left today" : " habits left today"));
                    } else {
                        views.setTextViewText(R.id.widget_today_subtitle, "All habits done today");
                    }

                    if (pendingList != null && pendingList.length() > 0) {
                        int[] itemIds = { R.id.widget_today_item_1, R.id.widget_today_item_2, R.id.widget_today_item_3 };
                        for (int i = 0; i < itemIds.length; i++) {
                            if (i < pendingList.length() && i < visibleRows) {
                                JSONObject item = pendingList.getJSONObject(i);
                                String name = item.optString("name", "Habit");
                                String emoji = item.optString("emoji", "⚡");
                                views.setViewVisibility(itemIds[i], View.VISIBLE);
                                views.setTextViewText(itemIds[i], "\u2610  " + emoji + "  " + name);
                                views.setContentDescription(itemIds[i], "Check in " + name);
                                Intent action = new Intent(context, json.optBoolean("lockEnabled", true) || !"boolean".equals(item.optString("kind", "boolean")) ? MainActivity.class : TodayWidgetProvider.class);
                                action.setAction(ACTION_CHECKIN_HABIT);
                                action.setData(android.net.Uri.parse("dailyspark://widget/" + json.optString("day") + "/" + android.net.Uri.encode(item.optString("id"))));
                                action.putExtra(EXTRA_HABIT_ID, item.optString("id"));
                                action.putExtra("day", json.optString("day"));
                                boolean open = json.optBoolean("lockEnabled", true) || !"boolean".equals(item.optString("kind", "boolean"));
                                PendingIntent pending = open
                                        ? PendingIntent.getActivity(context, i + 1, action, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)
                                        : PendingIntent.getBroadcast(context, i + 1, action, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                                views.setOnClickPendingIntent(itemIds[i], pending);
                            } else {
                                views.setViewVisibility(itemIds[i], View.GONE);
                            }
                        }
                    } else {
                        views.setViewVisibility(R.id.widget_today_item_1, View.VISIBLE);
                        views.setTextViewText(R.id.widget_today_item_1, expired ? "Open Daily Spark to refresh today" : "\u2713  All caught up for today");
                        views.setOnClickPendingIntent(R.id.widget_today_item_1, pendingOpen);
                        views.setViewVisibility(R.id.widget_today_item_2, View.GONE);
                        views.setViewVisibility(R.id.widget_today_item_3, View.GONE);
                    }
                }
            }
        } catch (Exception e) {
            // Fallback gracefully
        }

        views.setInt(R.id.widget_today_container, "setBackgroundResource", palette.bgDrawable);
        views.setTextColor(R.id.widget_today_title, palette.foreground);
        views.setTextColor(R.id.widget_today_subtitle, palette.muted);
        views.setTextColor(R.id.widget_today_streak_badge, palette.accent);
        int[] itemIds = { R.id.widget_today_item_1, R.id.widget_today_item_2, R.id.widget_today_item_3 };
        for (int itemId : itemIds) {
            views.setInt(itemId, "setBackgroundResource", palette.itemDrawable);
            views.setTextColor(itemId, palette.foreground);
        }

        manager.updateAppWidget(appWidgetId, views);
    }
}

