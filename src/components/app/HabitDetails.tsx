import { useState, useMemo } from "react";
import { DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { PixelHeart, PixelSparkles, PixelPlus, PixelPlay, PixelPause, PixelClock, PixelStar, PixelArchive, PixelTrash } from "@/components/ui/pixel-icon";
import { HabitIcon, HABIT_ICONS, emojiForIcon, getIcon } from "@/lib/habits/icons";
import { COLOR_OPTIONS, COLOR_SWATCH, type Habit } from "@/lib/habits/types";
import { habitActions } from "@/lib/habits/store";
import { getMilestones, isDoneOn, isArchived } from "@/lib/habits/logic";
import { addDays } from "@/lib/habits/dates";
import { hapticEngine } from "@/lib/habits/haptics";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ChevronDown, PencilLine } from "lucide-react";
import { HabitScheduleEditor } from "./HabitScheduleEditor";
const triggerLightHaptic = () => hapticEngine.tickTap();

export function HabitDetails({
  habit,
  today,
  onClose,
  onSnooze,
  onDelete,
  onEditDay,
  inline = false,
}: {
  habit: Habit;
  today: string;
  onClose: () => void;
  onSnooze: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
  onEditDay: (day: string) => void;
  inline?: boolean;
}) {
  const Title = inline ? "h2" : DialogTitle;
  const Description = inline ? "p" : DialogDescription;
  const [editName, setEditName] = useState(habit.name);
  const [editIcon, setEditIcon] = useState(habit.icon || "flame");
  const [editColor, setEditColor] = useState(habit.color || "fire");
  const [notes, setNotes] = useState(habit.notes ?? "");
  const [isPaused, setIsPaused] = useState(Boolean(habit.isPaused));
  const [showVacationInput, setShowVacationInput] = useState(false);
  const [vacStart, setVacStart] = useState("");
  const [vacEnd, setVacEnd] = useState("");
  const [vacReason, setVacReason] = useState("");
  const [reminderEnabled, setReminderEnabled] = useState(Boolean(habit.reminderEnabled));
  const [reminderTime, setReminderTime] = useState(habit.reminderTime || "09:00");
  const milestones = getMilestones(habit.bestStreak);

  const handleToggleReminder = (enabled: boolean) => {
    setReminderEnabled(enabled);
    habitActions.update(habit.id, {
      reminderEnabled: enabled,
      reminderTime: enabled ? reminderTime : undefined,
    });
  };

  const handleTimeChange = (newTime: string) => {
    setReminderTime(newTime);
    if (reminderEnabled) {
      habitActions.update(habit.id, { reminderTime: newTime });
    }
  };

  const handleAddVacation = () => {
    if (!vacStart || !vacEnd) return;
    habitActions.addVacation(habit.id, vacStart, vacEnd, vacReason);
    setVacStart("");
    setVacEnd("");
    setVacReason("");
    setShowVacationInput(false);
  };

  // Compute recent 14 days for quick check-in fill-in
  const recent14Days = useMemo(() => {
    const list: { dateStr: string; label: string; dayNum: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = addDays(today, -i);
      const dayNum = parseInt(d.slice(8), 10);
      const dayName = new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "narrow" });
      list.push({ dateStr: d, label: dayName, dayNum });
    }
    return list;
  }, [today]);

  const handleSaveNotes = () => {
    habitActions.updateNotes(habit.id, notes);
  };

  const handleSaveIdentity = () => {
    const name = editName.trim();
    if (!name) return;
    habitActions.update(habit.id, {
      name,
      icon: editIcon,
      emoji: emojiForIcon(editIcon),
      color: editColor,
    });
    toast.success("Habit details saved");
  };

  const handleTogglePause = () => {
    if (isPaused) {
      habitActions.resume(habit.id);
      setIsPaused(false);
    } else {
      habitActions.pause(habit.id, "User paused");
      setIsPaused(true);
    }
  };

  const handleApplyGrace = () => {
    habitActions.applyGrace(habit.id, "weekly");
  };

  const isCurrentlySnoozed =
    Boolean(habit.snoozedUntil) && Date.now() < (habit.snoozedUntil ?? 0);

  return (
    <div className="space-y-4 pt-1 text-sm">
      <DialogHeader className="sticky top-0 z-10 bg-card pb-3 text-left">
        <div className="flex items-center gap-3">
          <HabitIcon habit={{ icon: habit.icon, emoji: habit.emoji, color: habit.color }} size="lg" />
          <div className="min-w-0 flex-1">
            <Title className="font-display text-xl truncate">{habit.name}</Title>
            <Description className="text-xs text-muted-foreground">
              Created on {habit.createdAt} {habit.category ? `· #${habit.category}` : ""}
            </Description>
          </div>
        </div>
      </DialogHeader>

      <details className="group overflow-hidden rounded-2xl border border-border/50 bg-surface-2/50 transition-colors open:border-ember/35">
        <summary className="flex min-h-[68px] cursor-pointer list-none items-center gap-3 p-3 [&::-webkit-details-marker]:hidden">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-ember/20 bg-ember-soft text-ember">
            <PencilLine aria-hidden="true" className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-foreground">Habit identity</span>
            <span className="block truncate text-xs text-muted-foreground">Name, icon and color</span>
          </span>
          <span className="text-xs font-semibold text-ember">Edit</span>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
        </summary>
        <div className="space-y-4 border-t border-border/40 p-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-muted-foreground">Habit name</span>
            <Input
              value={editName}
              onChange={(event) => setEditName(event.target.value)}
              maxLength={80}
              aria-label="Habit name"
              className="bg-surface"
            />
          </label>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-muted-foreground">Icon</span>
              <span className="text-xs text-muted-foreground">{HABIT_ICONS.find(item => item.key === editIcon)?.label}</span>
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(44px,1fr))] gap-1">
              {HABIT_ICONS.map(({ key, label, Icon }) => (
                <button key={key} type="button" title={label} aria-label={label}
                  aria-pressed={editIcon === key} onClick={() => setEditIcon(key)}
                  className="grid min-h-11 min-w-11 place-items-center rounded-lg transition-colors hover:bg-surface aria-pressed:bg-surface aria-pressed:ring-2 aria-pressed:ring-ember focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember"
                  style={{ color: COLOR_SWATCH[editColor] }}>
                  <Icon aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-muted-foreground">Color</span>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((option) => (
                <button key={option.value} type="button" title={option.name}
                  aria-label={`Color ${option.name}`} aria-pressed={editColor === option.value}
                  onClick={() => setEditColor(option.value)}
                  className="size-11 rounded-full border-2 border-transparent transition-transform hover:scale-105 aria-pressed:border-white aria-pressed:ring-2 aria-pressed:ring-ember focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember"
                  style={{ backgroundColor: COLOR_SWATCH[option.value] }} />
              ))}
            </div>
          </div>
          <Button type="button" onClick={handleSaveIdentity} disabled={!editName.trim()} className="min-h-11 w-full">
            Save habit changes
          </Button>
        </div>
      </details>

      {/* Streak Stats */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl bg-surface-2 p-3">
          <p className="text-[22px] font-extrabold text-ember leading-none">{habit.currentStreak}</p>
          <p className="kicker mt-1">Current</p>
        </div>
        <div className="rounded-2xl bg-surface-2 p-3">
          <p className="text-[22px] font-extrabold leading-none">{habit.bestStreak}</p>
          <p className="kicker mt-1">Best</p>
        </div>
        <div className="rounded-2xl bg-surface-2 p-3">
          <p className="text-[22px] font-extrabold leading-none">{habit.completedDates.length}</p>
          <p className="kicker mt-1">Total</p>
        </div>
      </div>

      <HabitScheduleEditor key={habit.id} habit={habit} today={today} />

      {/* 14-Day Completion History (Fill-in) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-muted-foreground uppercase">
            Recent 14 Days Check-In
          </label>
          <span className="text-[10px] text-faint">Tap a day to edit</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5 p-2 rounded-2xl bg-surface-2 text-center">
          {recent14Days.map(({ dateStr, label, dayNum }) => {
            const isDone = isDoneOn(habit, dateStr);
            const isToday = dateStr === today;
            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => {
                  triggerLightHaptic();
                  onEditDay(dateStr);
                }}
                className={cn(
                  "flex flex-col items-center justify-center p-1 rounded-xl text-xs transition-all",
                  isDone
                    ? "bg-primary text-primary-foreground font-bold"
                    : "bg-surface text-faint hover:text-foreground",
                  isToday && !isDone && "ring-1 ring-ember"
                )}
                title={`${dateStr}: ${isDone ? "Completed" : "No completion recorded"}`}
              >
                <span className="text-[9px] uppercase opacity-75">{label}</span>
                <span className="text-[11px] font-bold mt-0.5">{dayNum}</span>
                <span className="mt-0.5 text-[10px]">{isDone ? "✓" : "○"}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Forgive Yesterday with Weekly Grace */}
      <div className="rounded-2xl border border-border/40 bg-surface-2/60 p-3 flex items-center justify-between">
        <div>
          <p className="font-semibold text-xs">Missed yesterday?</p>
          <p className="text-[11px] text-faint">Forgive with weekly grace allowance</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleApplyGrace}
          className="text-xs font-bold gap-1 text-ember border-ember/30 hover:bg-ember/10"
        >
          <PixelHeart className="size-3.5" /> Forgive
        </Button>
      </div>

      {/* Vacation / Pause Mode & Multi-period Vacation Ranges */}
      <div className="rounded-2xl border border-border/40 bg-surface-2/60 p-3 space-y-2.5">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-xs flex items-center gap-1.5">
              <PixelSparkles className="size-3.5 text-ember" /> Vacation &amp; Pause
            </p>
            <p className="text-[11px] text-faint">Freeze streak safely during travel or illness</p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowVacationInput(!showVacationInput)}
              className="text-xs font-bold gap-1 border-border text-faint hover:text-foreground"
            >
              <PixelPlus className="size-3" /> Interval
            </Button>
            <Button
              variant={isPaused ? "default" : "outline"}
              size="sm"
              onClick={handleTogglePause}
              className={cn(
                "text-xs font-bold gap-1",
                isPaused ? "bg-ember text-white" : "border-border text-faint hover:text-foreground"
              )}
            >
              {isPaused ? <PixelPlay className="size-3.5" /> : <PixelPause className="size-3.5" />}
              {isPaused ? "Resume" : "Pause"}
            </Button>
          </div>
        </div>

        {/* Form to add a vacation range */}
        {showVacationInput && (
          <div className="p-2.5 rounded-xl bg-surface border border-border/40 space-y-2 text-xs">
            <p className="font-semibold text-[11px] text-muted-foreground uppercase">Add Vacation Range</p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-faint block mb-0.5">Start Date</label>
                <Input
                  type="date"
                  value={vacStart}
                  onChange={(e) => setVacStart(e.target.value)}
                  className="h-7 text-xs bg-surface-2"
                />
              </div>
              <div>
                <label className="text-[10px] text-faint block mb-0.5">End Date</label>
                <Input
                  type="date"
                  value={vacEnd}
                  onChange={(e) => setVacEnd(e.target.value)}
                  className="h-7 text-xs bg-surface-2"
                />
              </div>
            </div>
            <Input
              type="text"
              placeholder="Reason (optional, e.g. Summer holiday, flu)"
              value={vacReason}
              onChange={(e) => setVacReason(e.target.value)}
              className="h-7 text-xs bg-surface-2"
            />
            <div className="flex justify-end gap-1.5 pt-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowVacationInput(false)}
                className="h-7 px-2 text-xs text-faint"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleAddVacation}
                disabled={!vacStart || !vacEnd}
                className="h-7 px-3 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Save Range
              </Button>
            </div>
          </div>
        )}

        {/* Existing vacation ranges list */}
        {habit.vacationRanges && habit.vacationRanges.length > 0 && (
          <div className="space-y-1 pt-1 border-t border-border/20">
            <p className="text-[10px] font-semibold text-faint uppercase">Scheduled Vacations</p>
            {habit.vacationRanges.map((vr, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-xs px-2 py-1 rounded-lg bg-surface/60 border border-border/20"
              >
                <span className="font-mono text-[11px] text-ember">
                  {vr.start} → {vr.end}
                  {vr.reason && <span className="font-sans text-faint ml-1.5 font-normal">({vr.reason})</span>}
                </span>
                <button
                  type="button"
                  onClick={() => habitActions.removeVacation(habit.id, idx)}
                  className="text-faint hover:text-destructive text-xs ml-2"
                  title="Remove vacation range"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Daily Reminder Time Picker */}
      <div className="rounded-2xl border border-border/40 bg-surface-2/60 p-3 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PixelClock className="size-4 text-ember" />
            <div>
              <p className="font-semibold text-xs">Daily Reminder</p>
              <p className="text-[11px] text-faint">
                {reminderEnabled ? `Scheduled for ${reminderTime} daily` : "Enable daily reminder alert"}
              </p>
            </div>
          </div>
          <Switch
            checked={reminderEnabled}
            onCheckedChange={handleToggleReminder}
          />
        </div>
        {reminderEnabled && (
          <div className="flex items-center justify-between pt-1 border-t border-white/5">
            <span className="text-xs text-muted-foreground">Alert time:</span>
            <Input
              type="time"
              value={reminderTime}
              onChange={(e) => handleTimeChange(e.target.value)}
              className="w-32 h-8 text-xs bg-surface text-center font-mono rounded-lg"
            />
          </div>
        )}
      </div>

      {/* Snooze Reminder */}
      <div className="rounded-2xl border border-border/40 bg-surface-2/60 p-3 flex items-center justify-between">
        <div>
          <p className="font-semibold text-xs">Snooze Notification</p>
          <p className="text-[11px] text-faint">
            {isCurrentlySnoozed
              ? `Snoozed until ${new Date(habit.snoozedUntil!).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
              : "Temporarily delay reminders today"}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onSnooze(habit)}
          className="text-xs font-bold gap-1 border-border text-faint hover:text-foreground"
        >
          <PixelClock className="size-3.5" />
          {isCurrentlySnoozed ? "Change" : "Snooze"}
        </Button>
      </div>

      {/* Per-Streak Notes */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-xs">
          <label className="font-semibold text-muted-foreground uppercase">Habit Guidelines &amp; Reflection</label>
          <span className="text-[10px] text-faint">{notes.length}/1000</span>
        </div>
        <Textarea
          value={notes}
          maxLength={1000}
          onBlur={handleSaveNotes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Record reminders, triggers, or personal guidelines for this habit..."
          className="text-xs min-h-[80px] bg-surface-2 resize-none"
        />
      </div>

      {/* Milestones for this habit */}
      {milestones.reached.length > 0 && (
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase">Milestones Unlocked</label>
          <div className="flex flex-wrap gap-2">
            {milestones.reached.map((m) => (
              <span
                key={m.days}
                className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-bold border border-ember/20 text-ember"
              >
                <span>{m.badge}</span> {m.days} Days ({m.title})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-1 border-t border-border/40 pt-2">
        <Button variant="ghost" size="sm" onClick={() => {
          const copy = habitActions.duplicate(habit.id);
          if (copy) {
            onClose();
            toast.success("Habit copied", { description: "The copy starts with an empty history." });
          }
        }}>
          Duplicate
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            habitActions.star(habit.id);
            onClose();
          }}
          className="text-xs gap-1.5 font-semibold text-faint hover:text-gold"
        >
          <PixelStar className={cn("size-3.5", habit.isStarred && "fill-gold text-gold")} />
          {habit.isStarred ? "Starred" : "Star"}
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            habitActions.archive(habit.id, !isArchived(habit));
            onClose();
          }}
          className="text-xs gap-1.5 font-semibold text-faint hover:text-foreground"
        >
          <PixelArchive className="size-3.5" />
          {isArchived(habit) ? "Unarchive" : "Archive"}
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(habit)}
          className="text-xs gap-1.5 font-semibold text-red-500 hover:text-red-600 hover:bg-red-500/10"
        >
          <PixelTrash className="size-3.5" /> Delete
        </Button>
      </div>
    </div>
  );
}
