package com.santhosh.dailyspark2;
import org.json.*;
import org.junit.*;
import java.text.SimpleDateFormat;
import java.util.*;
import static org.junit.Assert.*;
public class WidgetProjectionTest {
 @Before public void utc(){TimeZone.setDefault(TimeZone.getTimeZone("UTC"));}
 long at(String value)throws Exception{return new SimpleDateFormat("yyyy-MM-dd HH:mm",Locale.US).parse(value).getTime();}
 JSONObject habit()throws Exception{return new JSONObject("{id:'read',name:'Read',kind:'boolean',createdAt:'2026-11-01',completedDates:[]}");}
 JSONObject source(JSONObject habit)throws Exception{return new JSONObject().put("habits",new JSONArray().put(habit)).put("rolloverHour",3).put("lockEnabled",false);}
 JSONObject action(String day,boolean authorized)throws Exception{return new JSONObject().put("id",day+":read").put("habitId","read").put("day",day).put("kind","boolean").put("authorized",authorized);}
 @Test public void rollsAtSavedBoundaryWithoutApp()throws Exception{
  JSONObject s=source(habit());
  assertEquals("2026-11-28",WidgetProjection.project(s,new JSONArray(),at("2026-11-29 01:30")).getString("day"));
  JSONObject next=WidgetProjection.project(s,new JSONArray(),at("2026-11-29 03:00"));
  assertEquals("2026-11-29",next.getString("day"));assertEquals(1,next.getJSONArray("pendingHabits").length());
 }
 @Test public void retainsWidgetCompletionsAcrossDays()throws Exception{
  JSONArray actions=new JSONArray().put(action("2026-11-28",true)).put(action("2026-11-29",true));
  JSONObject next=WidgetProjection.project(source(habit()),actions,at("2026-11-30 08:00"));
  assertEquals(2,next.getInt("overallStreak"));assertEquals(1,next.getJSONArray("pendingHabits").length());
  assertEquals(4,next.getJSONArray("recentHeatLevels").getInt(68));
 }
 @Test public void lockedRequestsDoNotCompleteBeforeAuthentication()throws Exception{
  JSONObject next=WidgetProjection.project(source(habit()),new JSONArray().put(action("2026-11-29",false)),at("2026-11-29 08:00"));
  assertEquals(0,next.getInt("overallStreak"));assertEquals(1,next.getJSONArray("pendingHabits").length());
 }
 @Test public void weeklyTargetsIncludeQueuedPastDays()throws Exception{
  JSONObject h=habit().put("frequencyType","weekly_target").put("targetDaysPerWeek",2);
  JSONArray actions=new JSONArray().put(action("2026-11-27",true)).put(action("2026-11-28",true));
  assertEquals(0,WidgetProjection.project(source(h),actions,at("2026-11-29 08:00")).getJSONArray("pendingHabits").length());
  assertEquals(1,WidgetProjection.project(source(h),actions,at("2026-11-30 08:00")).getJSONArray("pendingHabits").length());
 }
 @Test public void weekdayChangesRespectEffectiveDate()throws Exception{
  JSONObject h=habit().put("scheduleHistory",new JSONArray("[{effectiveOn:'',frequencyType:'daily'},{effectiveOn:'2026-11-30',frequencyType:'specific_days',customDays:[2]}]"));
  assertEquals(1,WidgetProjection.project(source(h),new JSONArray(),at("2026-11-29 08:00")).getJSONArray("pendingHabits").length());
  assertEquals(0,WidgetProjection.project(source(h),new JSONArray(),at("2026-11-30 08:00")).getJSONArray("pendingHabits").length());
 }
}
