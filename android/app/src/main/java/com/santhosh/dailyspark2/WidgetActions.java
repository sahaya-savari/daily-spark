package com.santhosh.dailyspark2;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.File;
import java.nio.charset.StandardCharsets;
import android.util.AtomicFile;
import java.io.FileOutputStream;

final class WidgetActions {
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("widget_actions", Context.MODE_PRIVATE); }
    static synchronized JSONObject snapshot(Context c) throws Exception {
        AtomicFile file = new AtomicFile(new File(c.getFilesDir(), "widget_habits.json"));
        try (java.io.FileInputStream input = file.openRead(); java.io.ByteArrayOutputStream bytes = new java.io.ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192]; int read;
            while ((read = input.read(buffer)) != -1) bytes.write(buffer, 0, read);
            return new JSONObject(new String(bytes.toByteArray(), StandardCharsets.UTF_8));
        }
    }
    static synchronized JSONArray pending(Context c) throws Exception { return new JSONArray(prefs(c).getString("pending", "[]")); }
    static synchronized JSONObject effectiveSnapshot(Context c) throws Exception {
        return WidgetProjection.project(snapshot(c), pending(c), System.currentTimeMillis());
    }

    static synchronized void write(Context c, String data) throws Exception {
        JSONObject json = new JSONObject(data);
        AtomicFile file = new AtomicFile(new File(c.getFilesDir(), "widget_habits.json"));
        FileOutputStream out = file.startWrite();
        try { out.write(json.toString().getBytes(StandardCharsets.UTF_8)); file.finishWrite(out); }
        catch (Exception e) { file.failWrite(out); throw e; }
    }
    static synchronized boolean enqueue(Context c, Intent intent) {
        try {
            JSONObject data = effectiveSnapshot(c);
            String habitId = intent.getStringExtra("extra_habit_id");
            String day = intent.getStringExtra("day");
            if (habitId == null || day == null || !day.equals(data.optString("day")) || System.currentTimeMillis() >= data.optLong("expiresAt")) return false;
            JSONArray habits = data.optJSONArray("pendingHabits");
            JSONObject habit = null;
            if (habits != null) for (int i=0; i<habits.length(); i++) if (habitId.equals(habits.getJSONObject(i).optString("id"))) habit = habits.getJSONObject(i);
            if (habit == null) return false;
            JSONArray actions = pending(c);
            String id = day + ":" + habitId;
            for (int i=0; i<actions.length(); i++) if (id.equals(actions.getJSONObject(i).optString("id"))) return true;
            JSONObject action = new JSONObject();
            action.put("authorized", !data.optBoolean("lockEnabled", true));
            action.put("id", id); action.put("habitId", habitId); action.put("day", day); action.put("kind", habit.optString("kind", "boolean"));
            actions.put(action);
            return prefs(c).edit().putString("pending", actions.toString()).commit();
        } catch (Exception e) { return false; }
    }
    static synchronized void acknowledge(Context c, JSONArray ids) throws Exception {
        JSONArray old = pending(c), keep = new JSONArray();
        for (int i=0; i<old.length(); i++) {
            JSONObject action = old.getJSONObject(i); boolean found = false;
            for (int j=0; j<ids.length(); j++) if (action.optString("id").equals(ids.getString(j))) found=true;
            if (!found) keep.put(action);
        }
        if (!prefs(c).edit().putString("pending", keep.toString()).commit()) throw new Exception("Cannot save action acknowledgment");
    }
}
