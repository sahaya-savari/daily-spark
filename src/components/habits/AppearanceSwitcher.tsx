import React, { useState, useEffect } from "react";
import { Check, Sun, Moon, Palette, Type, LayoutGrid } from "lucide-react";
import {
  type ThemeMode,
  THEME_CONFIGS,
  getStoredTheme,
  setStoredTheme,
  normalizeThemeMode,
  resetStoredInterfacePreferences,
  applyStoredInterfacePreferences,
  type ColorMode,
} from "@/lib/habits/appearance";
import { useHabitStore, habitActions } from "@/lib/habits/store";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export type TypographyOption = "theme-default" | "modern-sans" | "compact-mono";
export type DensityOption = "comfortable" | "compact";

interface AppearanceSwitcherProps {
  className?: string;
  defaultTab?: "appearance" | "style";
  embedded?: boolean;
}

const STORAGE_KEYS = {
  font: "dailyspark_font_style",
  density: "dailyspark_density",
};

export const AppearanceSwitcher: React.FC<AppearanceSwitcherProps> = ({
  className,
  defaultTab = "appearance",
  embedded = false,
}) => {
  const { settings } = useHabitStore();
  const [activeTab, setActiveTab] = useState<"appearance" | "style">(defaultTab);
  const currentMode = normalizeThemeMode(settings.themeMode || getStoredTheme());
  const [isGlideEnabled, setIsGlideEnabled] = useState<boolean>(
    () => settings.solarCircadianGlide !== false,
  );

  const [font, setFont] = useState<TypographyOption>(() => {
    if (typeof window === "undefined") return "theme-default";
    const stored = localStorage.getItem(STORAGE_KEYS.font);
    return stored === "modern-sans" || stored === "compact-mono" ? stored : "theme-default";
  });

  const [density, setDensity] = useState<DensityOption>(() => {
    if (typeof window === "undefined") return "comfortable";
    return localStorage.getItem(STORAGE_KEYS.density) === "compact" ? "compact" : "comfortable";
  });

  useEffect(() => {
    if (typeof document === "undefined") return;
    applyStoredInterfacePreferences(currentMode);
  }, [font, density, currentMode]);

  const handleSelectTheme = (mode: "light" | "dark") => {
    setStoredTheme(mode);
    habitActions.updateSettings({
      themeMode: mode as ThemeMode,
      colorMode: mode as ColorMode,
    });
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

  const modes: Array<{ id: "light" | "dark"; icon: typeof Sun; swatch: string; card: string }> = [
    { id: "light", icon: Sun, swatch: "#F3F2EE", card: "#FFFFFF" },
    { id: "dark", icon: Moon, swatch: "#121210", card: "#1B1B18" },
  ];

  return (
    <div className={cn("space-y-4", !embedded && "min-w-0", className)}>
      {/* Segmented Control */}
      <div className="flex rounded-full border border-border bg-surface-soft p-1">
        <button
          type="button"
          onClick={() => setActiveTab("appearance")}
          aria-pressed={activeTab === "appearance"}
          className={cn(
            "flex flex-1 min-h-10 items-center justify-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
            activeTab === "appearance"
              ? "bg-ink text-surface shadow-sm"
              : "text-ink-secondary hover:text-ink",
          )}
        >
          <Palette className="size-3.5" aria-hidden="true" />
          <span>Appearance</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("style")}
          aria-pressed={activeTab === "style"}
          className={cn(
            "flex flex-1 min-h-10 items-center justify-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
            activeTab === "style"
              ? "bg-ink text-surface shadow-sm"
              : "text-ink-secondary hover:text-ink",
          )}
        >
          <LayoutGrid className="size-3.5" aria-hidden="true" />
          <span>Type &amp; Density</span>
        </button>
      </div>

      {activeTab === "appearance" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {modes.map(({ id, icon: Icon, swatch, card }) => {
              const cfg = THEME_CONFIGS[id];
              const selected = currentMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectTheme(id)}
                  aria-pressed={selected}
                  className={cn(
                    "relative flex flex-col items-start gap-3 rounded-[22px] border p-4 text-left transition-all cursor-pointer",
                    selected
                      ? "border-ink bg-surface shadow-[var(--shadow-card)] ring-2 ring-ink/10"
                      : "border-border bg-surface-soft hover:border-border-hi hover:bg-surface",
                  )}
                >
                  <div className="flex w-full items-center justify-between">
                    <div
                      className="flex h-10 w-16 items-center justify-center rounded-[12px] border border-black/10 p-1.5"
                      style={{ backgroundColor: swatch }}
                    >
                      <span
                        className="h-full w-full rounded-[8px] shadow-xs"
                        style={{ backgroundColor: card }}
                      />
                    </div>
                    {selected ? (
                      <span className="flex size-6 items-center justify-center rounded-full bg-ink text-surface">
                        <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                      </span>
                    ) : (
                      <Icon className="size-4 text-faint" aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-ink">{cfg.name}</p>
                    <p className="mt-0.5 text-xs leading-snug text-faint">{cfg.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-4 rounded-[18px] border border-border bg-surface-soft px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-ink">Accent color</p>
              <p className="text-xs text-faint">Default orange (#F97316) or pick your own</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Custom accent color"
                value={
                  typeof settings.customAccent === "string"
                    ? settings.customAccent
                    : "#F97316"
                }
                onChange={(e) => habitActions.updateSettings({ customAccent: e.target.value })}
                className="size-9 cursor-pointer rounded-full border border-border bg-transparent p-0.5"
              />
              {settings.customAccent ? (
                <button
                  type="button"
                  onClick={() => habitActions.updateSettings({ customAccent: null })}
                  className="text-xs font-semibold text-faint hover:text-ink cursor-pointer"
                >
                  Reset
                </button>
              ) : null}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-[18px] border border-border bg-surface-soft px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-ink">Evening warmth</p>
              <p className="text-xs text-faint">Subtle warm shift after sunset</p>
            </div>
            <Switch checked={isGlideEnabled} onCheckedChange={handleToggleGlide} />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-faint">
              <Type className="size-3.5" aria-hidden="true" /> Typography
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(
                [
                  { id: "theme-default", label: "Plus Jakarta Sans", note: "Default" },
                  { id: "modern-sans", label: "Inter", note: "Neutral sans" },
                  { id: "compact-mono", label: "JetBrains Mono", note: "Monospace" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectFont(item.id)}
                  aria-pressed={font === item.id}
                  className={cn(
                    "rounded-[16px] border px-3.5 py-3 text-left transition-all cursor-pointer",
                    font === item.id
                      ? "border-ink bg-surface shadow-[var(--shadow-card)]"
                      : "border-border bg-surface-soft hover:bg-surface",
                  )}
                >
                  <p className="text-xs font-bold text-ink">{item.label}</p>
                  <p className="text-[11px] text-faint">{item.note}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-faint">Card density</p>
            <div className="grid grid-cols-2 gap-2">
              {(["comfortable", "compact"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleSelectDensity(item)}
                  aria-pressed={density === item}
                  className={cn(
                    "min-h-11 rounded-[16px] border px-3.5 text-xs font-semibold capitalize transition-all cursor-pointer",
                    density === item
                      ? "border-ink bg-ink text-surface"
                      : "border-border bg-surface-soft text-ink-secondary hover:bg-surface",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              resetStoredInterfacePreferences();
              setFont("theme-default");
              setDensity("comfortable");
              handleSelectTheme("light");
              habitActions.updateSettings({ customAccent: null });
            }}
            className="text-xs font-semibold text-faint underline-offset-4 hover:text-ink hover:underline cursor-pointer"
          >
            Reset appearance to defaults
          </button>
        </div>
      )}
    </div>
  );
};
