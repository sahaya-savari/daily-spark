import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Download, ArrowRight } from "lucide-react";
import { createStreakBackup, type StreakDraft } from "@/lib/habits/backupCreator";
import { exportTextFile } from "@/lib/exportFile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "@tanstack/react-router";

type Row = Omit<StreakDraft, "days"> & { days: string };
const emptyRow = (): Row => ({ id: crypto.randomUUID(), name: "", days: "", reminderTime: "" });

export function BackupCreator() {
  const [rows, setRows] = useState<Row[]>(() => [emptyRow()]);
  const [rolloverHour, setRolloverHour] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const [downloadStatus, setDownloadStatus] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => { const timer = window.setInterval(() => setNow(new Date()), 60000); return () => clearInterval(timer); }, []);
  const preview = useMemo(() => {
    try { return { result: createStreakBackup(rows.map(row => ({...row, days:Number(row.days)})), {now, rolloverHour}), error:"" }; }
    catch (error) { return { result:null, error:error instanceof Error ? error.message : "Check the streak details." }; }
  }, [rows, now, rolloverHour]);
  const updateRow = (id: string, patch: Partial<Row>) => {
    setRows(current => current.map(row => row.id === id ? {...row,...patch} : row));
    setDownloadStatus("");
  };
  const download = async () => {
    if (!preview.result || saving) return;
    setSaving(true);
    try {
      const result = createStreakBackup(rows.map(row => ({...row,days:Number(row.days)})), {rolloverHour});
      await exportTextFile(result.json, result.filename, "application/json", "Streak backup");
      setDownloadStatus("Backup download started. Open Daily Spark and import it from Settings / Data & Backups.");
    } catch (error) { setDownloadStatus(error instanceof Error ? error.message : "The backup could not be downloaded."); }
    finally { setSaving(false); }
  };

  return <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
    <form className="min-w-0 space-y-5" onSubmit={event => {event.preventDefault(); void download();}}>
      <div className="space-y-4">
        {rows.map((row,index) => <fieldset key={row.id} className="min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-6">
          <legend className="px-2 text-sm font-semibold">Streak {index + 1}</legend>
          <div className="grid min-w-0 gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
            <label className="min-w-0 space-y-2 text-sm font-medium" htmlFor={`name-${row.id}`}>
              <span>Streak name</span>
              <Input id={`name-${row.id}`} value={row.name} onChange={event => updateRow(row.id,{name:event.target.value})} placeholder="Enter your streak name" required className="min-h-11 min-w-0" autoComplete="off" />
            </label>
            <label className="min-w-0 space-y-2 text-sm font-medium" htmlFor={`days-${row.id}`}>
              <span>Completed days</span>
              <Input id={`days-${row.id}`} type="number" inputMode="numeric" min={1} max={10000} step={1} value={row.days} onChange={event => updateRow(row.id,{days:event.target.value})} required className="min-h-11 min-w-0" />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
            <details className="min-w-0 flex-1">
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-ember">More options</summary>
              <label className="mt-2 block space-y-2 text-sm" htmlFor={`time-${row.id}`}>
                <span>Reminder time (optional)</span>
                <Input id={`time-${row.id}`} type="time" value={row.reminderTime} onChange={event => updateRow(row.id,{reminderTime:event.target.value})} className="min-h-11 max-w-48" />
                <span className="block text-xs leading-relaxed text-muted-foreground">Saved with the habit. Reminders need support and permission in the installed app; this website sends none.</span>
              </label>
            </details>
            <Button type="button" variant="ghost" disabled={rows.length === 1} aria-label={`Remove streak ${index+1}`} onClick={() => {setRows(current => current.filter(item => item.id !== row.id));setDownloadStatus("");}} className="min-h-11 gap-2"><Trash2 aria-hidden="true" className="size-4" />Remove</Button>
          </div>
        </fieldset>)}
      </div>
      <Button type="button" variant="outline" disabled={rows.length >= 50} onClick={() => {setRows(current => [...current,emptyRow()]);setDownloadStatus("");}} className="min-h-11 gap-2"><Plus aria-hidden="true" className="size-4" />Add another streak</Button>
      <details className="rounded-2xl border border-border bg-surface p-4">
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Day-start options</summary>
        <label htmlFor="backup-rollover" className="mt-2 block space-y-2 text-sm">
          <span>Your app day starts at</span>
          <select id="backup-rollover" value={rolloverHour} onChange={event => {setRolloverHour(Number(event.target.value));setDownloadStatus("");}} className="block min-h-11 w-full rounded-xl border border-border bg-background px-3 text-foreground">
            {Array.from({length:24},(_,hour) => <option key={hour} value={hour}>{String(hour).padStart(2,"0")}:00{hour===0 ? " (midnight)" : ""}</option>)}
          </select>
          <span className="block text-xs leading-relaxed text-muted-foreground">Match Settings / Preferences in the destination app. Dates use this device's local calendar.</span>
        </label>
      </details>
      {rows.some(row => row.name || row.days) && preview.error && <p role="alert" className="text-sm text-destructive">{preview.error}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={!preview.result || saving} className="min-h-11 gap-2"><Download aria-hidden="true" className="size-4" />{saving ? "Preparing download..." : "Download backup"}</Button>
        <Button type="button" variant="outline" onClick={() => {setRows([emptyRow()]);setRolloverHour(0);setNow(new Date());setDownloadStatus("");}} className="min-h-11">Clear</Button>
      </div>
      <p role="status" className="text-sm leading-relaxed text-muted-foreground">{downloadStatus}</p>
    </form>
    <aside className="min-w-0 space-y-5 lg:sticky lg:top-24">
      <section aria-labelledby="backup-preview-title" className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <h2 id="backup-preview-title" className="text-lg font-semibold">Your backup preview</h2>
        {preview.result ? <>
          <p className="mt-2 text-sm text-muted-foreground">Reference app day: <strong className="text-foreground">{preview.result.referenceDay}</strong></p>
          <ul className="mt-4 divide-y divide-border">
            {preview.result.backup.data.streaks.map(habit => <li key={habit.id} className="space-y-1 py-3 first:pt-0">
              <p className="break-words font-semibold">{habit.name}</p>
              <p className="text-sm text-ember">{habit.currentStreak} days; today still pending</p>
              <p className="text-xs leading-relaxed text-muted-foreground">{habit.createdAt} to {habit.lastCompletedDate}</p>
              <p className="text-sm text-muted-foreground">Next check-in: {habit.currentStreak + 1} days</p>
            </li>)}
          </ul>
        </> : <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Enter a name and the number of completed days to see the date range and expected streak.</p>}
        <p className="mt-4 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">The file contains fixed dates ending yesterday. Import on the reference app day to continue from the displayed count. If you import later, normal streak rules apply; regenerate the file when ready.</p>
      </section>
      <section className="space-y-3 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Import into Daily Spark</h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground"><li>Download the JSON file.</li><li>Open Settings / Data & Backups in the app and choose Import.</li><li>Review the import preview. Choose Merge to keep existing habits and preferences.</li></ol>
        <p className="text-xs leading-relaxed text-muted-foreground">Replace replaces the current habits and routines with the file's contents and applies its settings. Export your current records before choosing it.</p>
        <Link to="/backup-restore" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ember">Backup & restore guide<ArrowRight aria-hidden="true" className="size-4" /></Link>
      </section>
      <p className="text-xs leading-relaxed text-muted-foreground">Everything is generated on this device. Entries stay in memory until you clear or leave the page. No account, upload, or automatic import.</p>
    </aside>
  </div>;
}
