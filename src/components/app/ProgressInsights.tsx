import { useMemo, useState } from "react";
import type { Habit } from "@/lib/habits/types";
import { predictNextHabit } from "@/lib/habits/markovPredictor";
import { generateFrictionDiagnostics } from "@/lib/habits/bottleneckDetector";
import { generateArchaeologyReport } from "@/lib/habits/archaeology";

function InsightContents({habits,today,lastHabitId}:{habits:Habit[];today:string;lastHabitId:string|null}) {
  const report=useMemo(()=>generateArchaeologyReport(habits),[habits]);
  const friction=useMemo(()=>generateFrictionDiagnostics(habits,today),[habits,today]);
  const suggestion=useMemo(()=>lastHabitId?predictNextHabit(lastHabitId,habits,today):null,[lastHabitId,habits,today]);
  return <div className="space-y-4 pb-2 text-sm">
    <p className="text-muted-foreground">Patterns from your local history, not a guarantee of future results.</p>
    <dl className="grid grid-cols-2 gap-3"><div><dt className="text-muted-foreground">Lifetime check-ins</dt><dd className="text-xl font-semibold">{report.totalLifetimeCompletions}</dd></div><div><dt className="text-muted-foreground">Longest recorded run</dt><dd className="text-xl font-semibold">{report.longestRun?.streakLength??0} days</dd></div></dl>
    {report.longestRun&&<p className="break-words">{report.longestRun.habitName}: {report.longestRun.startDate} to {report.longestRun.endDate}</p>}
    {suggestion&&<p className="break-words">Suggested next: <strong>{suggestion.habitName}</strong>. {suggestion.reason}</p>}
    {friction.length>0?<ul className="space-y-3">{friction.map((item,index)=><li key={`${item.habitId}-${item.type}-${index}`} className="space-y-1 rounded-xl bg-surface-2 p-3"><p className="font-semibold">{item.habitName}: {item.title}</p><p className="text-muted-foreground">{item.detail}</p><p>{item.recommendation}</p></li>)}</ul>:<p className="text-muted-foreground">More recorded history will help reveal useful patterns.</p>}
  </div>;
}
export function ProgressInsights(props:{habits:Habit[];today:string;lastHabitId:string|null}) {
  const [open,setOpen]=useState(false);
  return <details className="rounded-3xl border border-border bg-surface px-4" onToggle={event=>setOpen(event.currentTarget.open)}><summary className="min-h-14 cursor-pointer py-4 font-semibold">Insights <span className="ml-2 text-xs font-normal text-muted-foreground">History and patterns</span></summary>{open&&<InsightContents {...props}/>}</details>;
}
