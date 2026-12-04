import { useMemo, useState } from "react";
import type { Habit } from "@/lib/habits/types";
import { predictNextHabit } from "@/lib/habits/markovPredictor";
import { generateFrictionDiagnostics } from "@/lib/habits/bottleneckDetector";
import { generateArchaeologyReport } from "@/lib/habits/archaeology";

function InsightContents({habits,today,lastHabitId}:{habits:Habit[];today:string;lastHabitId:string|null}) {
  const report=useMemo(()=>generateArchaeologyReport(habits),[habits]);
  const friction=useMemo(()=>generateFrictionDiagnostics(habits,today),[habits,today]);
  const suggestion=useMemo(()=>lastHabitId?predictNextHabit(lastHabitId,habits,today):null,[lastHabitId,habits,today]);
  return <div className="min-w-0 space-y-4 pb-2 text-sm">
    <dl className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="min-w-0"><dt className="break-words text-muted-foreground">Lifetime check-ins</dt><dd className="text-xl font-semibold">{report.totalLifetimeCompletions}</dd></div>
      <div className="min-w-0"><dt className="break-words text-muted-foreground">Longest streak</dt><dd className="text-xl font-semibold">{report.longestRun?.streakLength??0} days</dd></div>
    </dl>
    {report.longestRun&&<p className="break-words [overflow-wrap:anywhere]">{report.longestRun.habitName}: {report.longestRun.startDate} to {report.longestRun.endDate}</p>}
    {suggestion&&<p className="break-words [overflow-wrap:anywhere]">Suggested next: <strong>{suggestion.habitName}</strong>. {suggestion.reason}</p>}
    {friction.length>0?<ul className="min-w-0 space-y-3">{friction.map((item,index)=><li key={`${item.habitId}-${item.type}-${index}`} className="min-w-0 space-y-1 rounded-xl bg-surface-2 p-3"><p className="break-words font-semibold [overflow-wrap:anywhere]">{item.habitName}: {item.title}</p><p className="break-words text-muted-foreground [overflow-wrap:anywhere]">{item.detail}</p><p className="break-words [overflow-wrap:anywhere]">{item.recommendation}</p></li>)}</ul>:<p className="text-muted-foreground">More recorded history will help reveal useful patterns.</p>}
  </div>;
}
export function ProgressInsights(props:{habits:Habit[];today:string;lastHabitId:string|null}) {
  const [open,setOpen]=useState(false);
  return <details className="spark-panel min-w-0 rounded-3xl border border-border bg-surface px-4" onToggle={event=>setOpen(event.currentTarget.open)}><summary className="flex min-h-14 min-w-0 cursor-pointer flex-wrap items-baseline gap-x-2 gap-y-1 py-4 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember">Insights <span className="text-xs font-normal text-muted-foreground">History and patterns</span></summary>{open&&<InsightContents {...props}/>}</details>;
}
