package com.santhosh.dailyspark2;

import org.json.JSONArray;
import org.json.JSONObject;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TimeZone;

/** Same dated recurrence and completion semantics as the app, usable without its WebView. */
final class WidgetProjection {
    private static String day(Date value) { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(value); }
    static String addDay(String value, int delta) throws Exception {
        SimpleDateFormat format = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        Calendar date = Calendar.getInstance(); date.setTime(format.parse(value)); date.add(Calendar.DATE, delta);
        return day(date.getTime());
    }
    static boolean contains(JSONArray values, String target) {
        if (values != null) for (int i=0; i<values.length(); i++) if (target.equals(values.optString(i))) return true;
        return false;
    }
    private static JSONObject schedule(JSONObject habit, String today) {
        JSONObject active = habit; String effective = "";
        JSONArray history = habit.optJSONArray("scheduleHistory");
        if (history != null) for (int i=0; i<history.length(); i++) {
            JSONObject candidate = history.optJSONObject(i);
            if (candidate == null) continue;
            String date = candidate.optString("effectiveOn", "");
            if (date.compareTo(today)<=0 && date.compareTo(effective)>=0) { active=candidate; effective=date; }
        }
        return active;
    }
    static boolean due(JSONObject habit, String today, Set<String> completed) throws Exception {
        if (habit.optBoolean("isPaused")) return false;
        JSONObject schedule = schedule(habit, today);
        String frequency = schedule.optString("frequencyType", "daily");
        Calendar date = Calendar.getInstance(); date.setTime(new SimpleDateFormat("yyyy-MM-dd", Locale.US).parse(today));
        int weekday = date.get(Calendar.DAY_OF_WEEK)-1;
        if ("specific_days".equals(frequency)) {
            JSONArray days = schedule.optJSONArray("customDays");
            if (days == null || days.length()==0) return true;
            for (int i=0; i<days.length(); i++) if (days.optInt(i,-1)==weekday) return true;
            return false;
        }
        if ("weekly_target".equals(frequency) && !completed.contains(today)) {
            String monday = addDay(today, weekday==0 ? -6 : 1-weekday);
            int count=0;
            for (int i=0; i<7; i++) {
                String current=addDay(monday,i);
                if (current.compareTo(today)<=0 && current.compareTo(schedule.optString("effectiveOn", ""))>=0 && completed.contains(current)) count++;
            }
            return count<schedule.optInt("targetDaysPerWeek",1);
        }
        return true;
    }
    private static boolean done(JSONObject habit, String day, String today, Set<String> completed) {
        if (!"avoid".equals(habit.optString("kind"))) return completed.contains(day);
        if (day.compareTo(habit.optString("createdAt", "").split("T")[0])<0 || day.compareTo(today)>0) return false;
        JSONArray relapses=habit.optJSONArray("relapses");
        if(relapses!=null)for(int i=0;i<relapses.length();i++)if(day.equals(relapses.optJSONObject(i).optString("date")))return false;
        return true;
    }
    static JSONObject project(JSONObject source, JSONArray actions, long now) throws Exception {
        JSONObject result = new JSONObject(source.toString());
        JSONArray habits = source.optJSONArray("habits");
        if (habits == null) return result; // Legacy snapshot requires one app refresh.
        int rollover=Math.max(0,Math.min(23,source.optInt("rolloverHour",0)));
        Calendar clock=Calendar.getInstance(); clock.setTimeInMillis(now);
        Calendar logical=(Calendar)clock.clone();
        if (clock.get(Calendar.HOUR_OF_DAY)<rollover) logical.add(Calendar.DATE,-1);
        String today=day(logical.getTime());
        Calendar next=(Calendar)clock.clone();next.set(Calendar.HOUR_OF_DAY,rollover);next.set(Calendar.MINUTE,0);next.set(Calendar.SECOND,0);next.set(Calendar.MILLISECOND,0);
        if(next.getTimeInMillis()<=now)next.add(Calendar.DATE,1);
        result.put("day",today);result.put("expiresAt",next.getTimeInMillis());
        Map<String,Set<String>> completions=new HashMap<>();
        Set<String> allDays=new HashSet<>();
        for(int i=0;i<habits.length();i++) {
            JSONObject habit=habits.getJSONObject(i); Set<String> dates=new HashSet<>();
            JSONArray saved=habit.optJSONArray("completedDates");
            if(saved!=null)for(int j=0;j<saved.length();j++)dates.add(saved.optString(j));
            for(int j=0;j<actions.length();j++) {
                JSONObject action=actions.getJSONObject(j);
                if(action.optBoolean("authorized",false) && "boolean".equals(action.optString("kind")) && habit.optString("id").equals(action.optString("habitId"))) dates.add(action.optString("day"));
            }
            completions.put(habit.optString("id"),dates);allDays.addAll(dates);
        }
        JSONArray pending=new JSONArray();int active=0;
        for(int i=0;i<habits.length();i++) {
            JSONObject habit=habits.getJSONObject(i);
            if(!habit.isNull("archivedAt") && !habit.optString("archivedAt").isEmpty())continue;
            active++;
            Set<String> dates=completions.get(habit.optString("id"));
            if(!habit.optBoolean("isPaused") && due(habit,today,dates) && !done(habit,today,today,dates)) {
                JSONObject item=new JSONObject();item.put("id",habit.optString("id"));item.put("name",habit.optString("name"));item.put("emoji",habit.optString("emoji",""));item.put("kind",habit.optString("kind","boolean"));pending.put(item);
            }
        }
        result.put("pendingHabits",pending);
        int streak=0;String cursor=allDays.contains(today)?today:addDay(today,-1);
        while(allDays.contains(cursor)){streak++;cursor=addDay(cursor,-1);}
        result.put("overallStreak",streak);
        JSONArray levels=new JSONArray();
        for(int offset=69;offset>=0;offset--) {
            String current=addDay(today,-offset);int count=0;
            for(int i=0;i<habits.length();i++) {
                JSONObject habit=habits.getJSONObject(i);
                if(!habit.isNull("archivedAt") && !habit.optString("archivedAt").isEmpty())continue;
                if(done(habit,current,today,completions.get(habit.optString("id"))))count++;
            }
            double ratio=(double)count/Math.max(1,active);
            levels.put(count==0?0:ratio>=1?4:ratio>=.65?3:ratio>=.35?2:1);
        }
        result.put("recentHeatLevels",levels);
        return result;
    }
}
