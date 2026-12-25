export type ThemeMode = "light" | "dark" | "minimal" | "classic" | "expressive";
export type ResolvedThemeMode = "light" | "dark";

export interface ThemeConfig {
  id: ThemeMode;
  name: string;
  subtitle: string;
  fontDisplay: string;
  fontApp: string;
  bg: string;
  surface: string;
  surface2: string;
  fg: string;
  muted: string;
  accent: string;
  accentForeground: string;
  glow: string;
  soft: string;
  border: string;
  radius: string;
  heat: [string, string, string, string, string];
}

const LIGHT_CONFIG: ThemeConfig = {
  id: "light",
  name: "Warm Light",
  subtitle: "Stone canvas, crisp white cards, and charcoal ink",
  fontDisplay: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
  fontApp: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
  bg: "#F3F2EE",
  surface: "#FFFFFF",
  surface2: "#F8F7F4",
  fg: "#1A1A1A",
  muted: "#5C5B57",
  accent: "#F97316",
  accentForeground: "#FFFFFF",
  glow: "rgba(249, 115, 22, 0.22)",
  soft: "#FFF1E6",
  border: "#E5E3DD",
  radius: "22px",
  heat: ["#EAE8E3", "#FFEDD5", "#FDBA74", "#FB923C", "#F97316"],
};

const DARK_CONFIG: ThemeConfig = {
  id: "dark",
  name: "Clean Dark",
  subtitle: "Deep warm charcoal with soft elevation and orange accents",
  fontDisplay: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
  fontApp: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
  bg: "#121210",
  surface: "#1B1B18",
  surface2: "#23231F",
  fg: "#F5F4F0",
  muted: "#A6A49C",
  accent: "#F97316",
  accentForeground: "#FFFFFF",
  glow: "rgba(249, 115, 22, 0.28)",
  soft: "rgba(249, 115, 22, 0.16)",
  border: "#2E2E29",
  radius: "22px",
  heat: ["#2C2C27", "#431F0A", "#7C2D12", "#C2410C", "#F97316"],
};

export const THEME_CONFIGS: Record<ThemeMode, ThemeConfig> = {
  light: LIGHT_CONFIG,
  dark: DARK_CONFIG,
  // Legacy aliases keep older backups and references seamlessly mapped to Siftix/Tuya
  minimal: LIGHT_CONFIG,
  classic: LIGHT_CONFIG,
  expressive: LIGHT_CONFIG,
};

const STORAGE_KEY = "streakflame_appearance_theme";

export function normalizeThemeMode(mode?: string | null): ResolvedThemeMode {
  return mode === "dark" ? "dark" : "light";
}

export function applyStoredInterfacePreferences(mode?: ThemeMode): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const root = document.documentElement;
  const resolved = normalizeThemeMode(mode ?? getStoredTheme());
  const config = THEME_CONFIGS[resolved];
  const font = localStorage.getItem("dailyspark_font_style") || "theme-default";
  const density = localStorage.getItem("dailyspark_density") || "comfortable";

  const fontFamily =
    font === "compact-mono"
      ? '"JetBrains Mono", ui-monospace, monospace'
      : font === "modern-sans"
        ? '"Inter", system-ui, sans-serif'
        : config.fontApp;

  root.style.setProperty("--font-app", fontFamily);
  root.style.setProperty("--font-sans", fontFamily);
  root.style.setProperty("--font-display", font === "compact-mono" ? fontFamily : config.fontDisplay);

  root.classList.remove("density-comfortable", "density-compact");
  root.classList.add(`density-${density === "compact" ? "compact" : "comfortable"}`);
}

export function getStoredTheme(): ResolvedThemeMode {
  if (typeof window === "undefined") return "light";
  const stored = localStorage.getItem(STORAGE_KEY);
  return normalizeThemeMode(stored);
}

export function setStoredTheme(mode: ThemeMode): void {
  if (typeof window === "undefined") return;
  const resolved = normalizeThemeMode(mode);
  localStorage.setItem(STORAGE_KEY, resolved);
  applyThemeToDocument(resolved);
}

export type ColorMode = "system" | "light" | "dark" | "amoled";

export function accentInk(hex: string): string {
  const rgb = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const [r, g, b] = rgb.map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#1A1A1A" : "#FFFFFF";
}

export function resetStoredInterfacePreferences(): void {
  for (const key of ["dailyspark_font_style", "dailyspark_density", "dailyspark_icon_style"]) {
    localStorage.removeItem(key);
  }
  applyStoredInterfacePreferences();
}

/**
 * Injects Siftix/Tuya CSS variables and light/dark classes onto document root.
 * 100% offline, zero network requests, zero CDNs.
 */
export function applyThemeToDocument(
  mode: ThemeMode,
  circadianWarmth = 0,
  options: { colorMode?: ColorMode | undefined; customAccent?: string | null | undefined } = {},
): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  const isDark =
    options.colorMode === "dark" ||
    options.colorMode === "amoled" ||
    (options.colorMode === "system" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches) ||
    (!options.colorMode && normalizeThemeMode(mode) === "dark");

  const config = isDark ? DARK_CONFIG : LIGHT_CONFIG;
  const light = !isDark;
  const background = options.colorMode === "amoled" ? "#000000" : config.bg;
  const surface = config.surface;
  const surface2 = config.surface2;
  const surfaceMuted = isDark ? "#2C2C27" : "#EAE8E3";
  const foreground = config.fg;
  const muted = config.muted;
  const faint = isDark ? "#8E8D85" : "#8C8B86";
  const border = config.border;

  const custom = options.customAccent && /^#[0-9a-f]{6}$/i.test(options.customAccent) ? options.customAccent : null;
  const accent = custom ?? config.accent;
  const textAccent = custom
    ? `color-mix(in srgb, ${accent} 65%, ${light ? "#000000" : "#FFFFFF"})`
    : isDark
      ? "#FB923C"
      : "#C2410C";
  const ink = custom ? accentInk(accent) : config.accentForeground;
  const heat = custom
    ? [surfaceMuted, ...[25, 45, 70].map((level) => `color-mix(in srgb, ${accent} ${level}%, ${surface})`), accent]
    : config.heat;

  root.classList.toggle("light", light);
  root.classList.toggle("dark", isDark);
  root.style.colorScheme = light ? "light" : "dark";
  root.classList.remove("theme-classic", "theme-minimal", "theme-expressive", "theme-light", "theme-dark");
  root.classList.add(isDark ? "theme-dark" : "theme-light");

  root.style.setProperty("--font-display", config.fontDisplay);
  root.style.setProperty("--font-app", config.fontApp);
  root.style.setProperty("--font-mono", '"JetBrains Mono", ui-monospace, monospace');
  root.style.setProperty("--radius", config.radius);

  if (circadianWarmth > 0) {
    root.style.setProperty("--circadian-warmth", circadianWarmth.toFixed(3));
    root.style.setProperty("--circadian-amber-tint", `rgba(249, 115, 22, ${(circadianWarmth * 0.05).toFixed(3)})`);
  } else {
    root.style.setProperty("--circadian-warmth", "0");
    root.style.setProperty("--circadian-amber-tint", "transparent");
  }

  root.style.setProperty("--canvas", background);
  root.style.setProperty("--background", background);
  root.style.setProperty("--surface", surface);
  root.style.setProperty("--surface-soft", surface2);
  root.style.setProperty("--surface-muted", surfaceMuted);
  root.style.setProperty("--surface-2", surface2);
  root.style.setProperty("--card", surface);
  root.style.setProperty("--foreground", foreground);
  root.style.setProperty("--ink", foreground);
  root.style.setProperty("--ink-secondary", isDark ? "#C2C0B8" : "#5C5B57");
  root.style.setProperty("--popover", surface);
  root.style.setProperty("--popover-foreground", foreground);
  root.style.setProperty("--card-foreground", foreground);
  root.style.setProperty("--muted", surfaceMuted);
  root.style.setProperty("--muted-foreground", muted);
  root.style.setProperty("--faint", faint);
  root.style.setProperty("--border", border);
  root.style.setProperty("--divider", isDark ? "#262622" : "#ECEAE5");
  root.style.setProperty("--ring", foreground);
  root.style.setProperty("--primary", foreground);
  root.style.setProperty("--primary-foreground", isDark ? "#121210" : "#FFFFFF");
  root.style.setProperty("--cta", foreground);
  root.style.setProperty("--cta-foreground", isDark ? "#121210" : "#FFFFFF");
  root.style.setProperty("--color-ember", accent);
  root.style.setProperty("--ember", accent);
  root.style.setProperty("--ember-text", textAccent);
  root.style.setProperty("--ember-glow", custom ? `color-mix(in srgb, ${accent} 30%, transparent)` : config.glow);
  root.style.setProperty("--ember-soft", custom ? `color-mix(in srgb, ${accent} 14%, transparent)` : config.soft);
  root.style.setProperty("--ember-foreground", ink);
  root.style.setProperty("--orange", accent);
  root.style.setProperty("--orange-soft", custom ? `color-mix(in srgb, ${accent} 14%, transparent)` : config.soft);
  root.style.setProperty("--heat-0", heat[0]);
  root.style.setProperty("--heat-1", heat[1]);
  root.style.setProperty("--heat-2", heat[2]);
  root.style.setProperty("--heat-3", heat[3]);
  root.style.setProperty("--heat-4", heat[4]);

  try {
    let metaTheme = document.querySelector('meta[name="theme-color"]');
    if (!metaTheme) {
      metaTheme = document.createElement("meta");
      metaTheme.setAttribute("name", "theme-color");
      document.head.appendChild(metaTheme);
    }
    metaTheme.setAttribute("content", background);
  } catch {
    /* ignore in non-browser env */
  }

  applyStoredInterfacePreferences(isDark ? "dark" : "light");
}
