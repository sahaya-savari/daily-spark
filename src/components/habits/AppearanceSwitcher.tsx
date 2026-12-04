import React, { useState, useEffect } from "react";
import { Check, Sun, Moon, Palette, Type, LayoutGrid, Sparkles } from "lucide-react";
import {
  type ThemeMode,
  THEME_CONFIGS,
  getStoredTheme,
  setStoredTheme,
  accentInk,
  resetStoredInterfacePreferences,
  type ColorMode,
  applyStoredInterfacePreferences,
} from "@/lib/habits/appearance";
import { useHabitStore, habitActions } from "@/lib/habits/store";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export type TypographyOption = "theme-default" | "modern-sans" | "humanist-display" | "compact-mono";
export type DensityOption = "comfortable" | "compact";
export type IconStyleOption = "signature-spark" | "minimal-modern" | "pixel-retro";

interface AppearanceSwitcherProps {
  className?: string;
  defaultTab?: "appearance" | "style";
  embedded?: boolean;
}

const STORAGE_KEYS = {
  font: "dailyspark_font_style",
  density: "dailyspark_density",
  iconStyle: "dailyspark_icon_style",
};

export const AppearanceSwitcher: React.FC<AppearanceSwitcherProps> = ({
  className,
  defaultTab = "appearance",
  embedded = false,
}) => {
  const { settings } = useHabitStore();
  const [activeTab, setActiveTab] = useState<"appearance" | "style">(defaultTab);
  const currentMode = settings.themeMode || getStoredTheme();
  const [isGlideEnabled, setIsGlideEnabled] = useState<boolean>(
    () => settings.solarCircadianGlide !== false
  );

  const [font, setFont] = useState<TypographyOption>(() => {
    if (typeof window === "undefined") return "theme-default";
    return (localStorage.getItem(STORAGE_KEYS.font) as TypographyOption) || "theme-default";
  });

  const [density, setDensity] = useState<DensityOption>(() => {
    if (typeof window === "undefined") return "comfortable";
    return (localStorage.getItem(STORAGE_KEYS.density) as DensityOption) || "comfortable";
  });

  const [iconStyle, setIconStyle] = useState<IconStyleOption>(() => {
    if (typeof window === "undefined") return "signature-spark";
    return (localStorage.getItem(STORAGE_KEYS.iconStyle) as IconStyleOption) || "signature-spark";
  });

  useEffect(() => {
    if (typeof document === "undefined") return;
    applyStoredInterfacePreferences(currentMode);
  }, [font, density, iconStyle, currentMode]);

  const handleSelectTheme = (mode: ThemeMode) => {
    setStoredTheme(mode);
    habitActions.updateSettings({ themeMode: mode });
  };

  const handleToggleGlide = (enabled: boolean) => {
    setIsGlideEnabled(enabled);
    habitActions.updateSettings({ solarCircadianGlide: enabled });
  };

  const handleSelectFont = (f: TypographyOption) => {
    setFont(f);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.font, f);
    }
  };

  const handleSelectDensity = (d: DensityOption) => {
    setDensity(d);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.density, d);
    }
  };

  const handleSelectIconStyle = (i: IconStyleOption) => {
    setIconStyle(i);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.iconStyle, i);
    }
  };

  // 1. Classic, 2. Expressive, 3. Minimal
  const orderedThemeModes: ThemeMode[] = ["minimal", "classic", "expressive"];

  return (
    <div className={cn("space-y-4", !embedded && "min-w-0", className)}>
      {/* Tab Segmented Control */}
      <div className={cn("flex rounded-xl bg-surface-2 p-1 border border-white/5", !embedded && "min-w-0")}>
        <button
          type="button"
          onClick={() => setActiveTab("appearance")}
          aria-pressed={activeTab === "appearance"}
          className={cn(
            "flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer",
            !embedded && "min-h-11 min-w-0",
            activeTab === "appearance"
              ? "bg-surface text-foreground shadow-sm font-bold"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Palette className="size-3.5 text-ember" />
          <span>Appearance</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("style")}
          aria-pressed={activeTab === "style"}
          className={cn(
            "flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer",
            !embedded && "min-h-11 min-w-0",
            activeTab === "style"
              ? "bg-surface text-foreground shadow-sm font-bold"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Type className="size-3.5 text-ember" />
          <span>App Style</span>
        </button>
      </div>

      {activeTab === "appearance" ? (
        <div className="space-y-4">
          <h3 className="font-display text-base font-bold text-foreground">Theme</h3>

          {/* 3 Interactive Theme Preview Cards: 1. Classic, 2. Expressive, 3. Minimal */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {orderedThemeModes.map((mode) => {
              const cfg = THEME_CONFIGS[mode];
              const isSelected = currentMode === mode;

              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleSelectTheme(mode)}
                  aria-pressed={isSelected}
                  className={cn(
                    "relative flex flex-col justify-between p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer overflow-hidden group",
                    !embedded && "min-w-0",
                    isSelected
                      ? "border-ember bg-surface-2 ring-2 ring-ember/40 shadow-md scale-[1.01]"
                      : "border-border/40 bg-surface hover:bg-surface-2/60"
                  )}
                >
                  {/* Checkmark badge */}
                  {isSelected && (
                    <span className="absolute top-3 right-3 grid size-5 place-items-center rounded-full bg-ember text-white shadow-sm">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  )}

                  <div>
                    <p className="font-bold text-sm text-foreground flex items-center gap-1.5">
                      {cfg.name}
                    </p>
                    <p className={cn("text-[11px] text-muted-foreground mt-0.5", embedded ? "line-clamp-1" : "break-words [overflow-wrap:anywhere]")}>
                      {cfg.subtitle}
                    </p>
                  </div>

                  {/* Unified Morning Flow card corner radius: rounded-2xl (16px) */}
                  <div
                    className="mt-3 p-2.5 rounded-2xl border border-white/10 text-xs space-y-1.5"
                    style={{
                      backgroundColor: cfg.bg,
                      color: cfg.fg,
                      borderRadius: "16px",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="font-bold text-[12px] truncate"
                        style={{ fontFamily: cfg.fontDisplay }}
                      >
                        Morning Flow
                      </span>
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: cfg.accent }}
                      />
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden bg-white/10">
                      <div
                        className="h-full w-2/3 rounded-full"
                        style={{ backgroundColor: cfg.accent }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-3 rounded-2xl border border-border bg-surface-2 p-3">
            <label className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
              Color mode
              <select className="min-h-11 rounded-xl border border-border bg-surface px-3" value={settings.colorMode ?? "amoled"}
                onChange={(event) => habitActions.updateSettings({ colorMode: event.target.value as ColorMode })}>
                <option value="system">System</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="amoled">AMOLED</option>
              </select>
            </label>
            <label className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
              Custom accent
              <input aria-label="Custom accent" className="h-11 w-16 rounded-lg border border-border bg-surface p-1" type="color"
                value={settings.customAccent ?? THEME_CONFIGS[currentMode].accent}
                onChange={(event) => habitActions.updateSettings({ customAccent: event.target.value })} />
            </label>
            {settings.customAccent && (
              <p className="w-fit rounded-lg px-3 py-2 text-sm font-semibold" style={{ background: settings.customAccent, color: accentInk(settings.customAccent) }}>Accent preview</p>
            )}
            <label className="flex min-h-11 items-center justify-between gap-2 text-sm font-semibold">
              Reduce motion
              <Switch checked={settings.reduceMotion === true} onCheckedChange={(checked) => habitActions.updateSettings({ reduceMotion: checked })} />
            </label>
            <label className="flex min-h-11 items-center justify-between gap-2 text-sm font-semibold">
              Haptic feedback
              <Switch checked={settings.hapticsEnabled !== false} onCheckedChange={(checked) => habitActions.updateSettings({ hapticsEnabled: checked })} />
            </label>
            <button type="button" className="min-h-11 text-sm font-semibold text-foreground underline" onClick={() => {
              resetStoredInterfacePreferences();
              setFont("theme-default");
              setDensity("comfortable");
              setIconStyle("signature-spark");
              setIsGlideEnabled(true);
              setStoredTheme("classic");
              habitActions.updateSettings({ themeMode: "classic", colorMode: "amoled", customAccent: null, solarCircadianGlide: true, reduceMotion: false, hapticsEnabled: true });
            }}>Reset appearance</button>
          </div>
          {/* Solar Circadian Theme Glide Switch */}
          <div className="rounded-2xl border border-border/40 bg-surface p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-amber-500/10 text-amber-500">
                {isGlideEnabled ? <Moon className="size-4" /> : <Sun className="size-4" />}
              </span>
              <div>
                <p className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                  Warm colors at night
                </p>
                <p className="text-[11px] text-faint">
                  Switches to warmer colors at night.
                </p>
              </div>
            </div>
            <Switch
              aria-label="Warm colors at night"
              checked={isGlideEnabled}
              onCheckedChange={handleToggleGlide}
            />
          </div>
        </div>
      ) : (
        /* App Style Tab: Typography, Density, Icon Style */
        <div className="space-y-4">
          {/* 1. Typography Options */}
          <div className={cn("space-y-2", !embedded && "min-w-0")}>
            <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
              <Type className="size-3.5 text-ember" /> Text style
            </label>
            <div className={cn("grid gap-2", embedded ? "grid-cols-3" : "grid-cols-1 sm:grid-cols-2")}>
              {[
                { id: "theme-default", name: "Follow theme", desc: embedded ? "Use the selected theme?s fonts" : "Use the selected theme's fonts" },
                { id: "modern-sans", name: "Modern Sans", desc: "Inter geometric clean" },
                { id: "humanist-display", name: "Humanist", desc: "Mozilla headline editorial" },
                { id: "compact-mono", name: "Compact Mono", desc: "Geist tabular code" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectFont(item.id as TypographyOption)}
                  aria-pressed={font === item.id}
                  className={cn(
                    "p-3 rounded-2xl border text-left transition-all cursor-pointer",
                    !embedded && "min-h-11 min-w-0",
                    font === item.id
                      ? "bg-surface-2 border-ember ring-1 ring-ember text-foreground shadow-sm"
                      : "bg-surface border-white/5 text-muted-foreground hover:text-foreground"
                  )}
                >
                  <p className="font-bold text-xs">{item.name}</p>
                  <p className={cn("text-[10px] text-muted-foreground mt-0.5", embedded ? "line-clamp-1" : "break-words [overflow-wrap:anywhere]")}>{item.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Display Density */}
          <div className={cn("space-y-2", !embedded && "min-w-0")}>
            <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
              <LayoutGrid className="size-3.5 text-ember" /> Spacing
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "comfortable", name: "Comfortable", desc: "Roomy touch targets and balanced whitespace" },
                { id: "compact", name: "Compact", desc: "Dense layout showing more habits per screen" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectDensity(item.id as DensityOption)}
                  aria-pressed={density === item.id}
                  className={cn(
                    "p-3 rounded-2xl border text-left transition-all cursor-pointer",
                    !embedded && "min-h-11 min-w-0",
                    density === item.id
                      ? "bg-surface-2 border-ember ring-1 ring-ember text-foreground shadow-sm"
                      : "bg-surface border-white/5 text-muted-foreground hover:text-foreground"
                  )}
                >
                  <p className="font-bold text-xs">{item.name}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{item.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* 3. Icon Style */}
          <div className={cn("space-y-2", !embedded && "min-w-0")}>
            <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-ember" /> Icon Style
            </label>
            <div className={cn("grid gap-2", embedded ? "grid-cols-3" : "grid-cols-1 sm:grid-cols-3")}>
              {[
                { id: "signature-spark", name: embedded ? "⚡ SparkMark" : "SparkMark", desc: "Botanical gold spark" },
                { id: "minimal-modern", name: "Minimal", desc: "Clean line geometry" },
                { id: "pixel-retro", name: "Pixel Retro", desc: "16-bit pixel nostalgia" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectIconStyle(item.id as IconStyleOption)}
                  aria-pressed={iconStyle === item.id}
                  className={cn(
                    "p-3 rounded-2xl border text-left transition-all cursor-pointer",
                    !embedded && "min-h-11 min-w-0",
                    iconStyle === item.id
                      ? "bg-surface-2 border-ember ring-1 ring-ember text-foreground shadow-sm"
                      : "bg-surface border-white/5 text-muted-foreground hover:text-foreground"
                  )}
                >
                  <p className="font-bold text-xs">{item.name}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{item.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

