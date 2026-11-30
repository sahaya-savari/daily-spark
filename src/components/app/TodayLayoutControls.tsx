import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { habitActions } from "@/lib/habits/store";
import { captureTodayLayout, SIMPLE_TODAY_LAYOUT } from "@/lib/habits/todayLayout";
import type { HabitSettings } from "@/lib/habits/types";
import { toast } from "sonner";

export function TodayLayoutControls({settings}:{settings:HabitSettings}) {
  return <div className="space-y-3">
    <Button type="button" variant="outline" className="min-h-11 w-full" onClick={() => {
      const previous=captureTodayLayout(settings);
      if (!habitActions.updateSettings({...SIMPLE_TODAY_LAYOUT})) return;
      toast("Simpler Today layout applied",{action:{label:"Undo",onClick:()=>{habitActions.updateSettings(previous);}}});
    }}>Use simpler layout</Button>
    {([
      ["Next up card","Your next scheduled habit and quick check-in","todayShowNextUp"],
      ["Weekly rhythm","A compact seven-day summary","todayShowWeeklyRhythm"],
      ["Pinned routines","Collections pinned to your Today screen","todayShowRoutines"],
      ["Day planner","Optional tasks alongside your habits","todayPlannerEnabled"],
    ] as const).map(([title,description,key])=><div key={key} className="flex min-h-16 items-center justify-between gap-4 rounded-2xl bg-surface p-3"><div className="min-w-0"><p className="text-sm font-bold">{title}</p><p className="text-xs text-muted-foreground">{description}</p></div><Switch aria-label={title} checked={key==="todayPlannerEnabled"?settings[key]===true:settings[key]!==false} onCheckedChange={checked=>habitActions.updateSettings({[key]:checked})}/></div>)}
    <label className="block space-y-2 rounded-2xl bg-surface p-3 text-sm font-semibold">Completed habits<select aria-label="Completed habits on Today" className="min-h-11 w-full rounded-lg border border-border bg-background px-3" value={settings.todayCompletedDisplay??"show"} onChange={e=>habitActions.updateSettings({todayCompletedDisplay:e.target.value as "show"|"last"|"hide"})}><option value="show">Show in normal order</option><option value="last">Show after pending habits</option><option value="hide">Hide completed habits</option></select></label>
  </div>;
}
