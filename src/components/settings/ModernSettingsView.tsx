import { isTauriDesktop } from "@/lib/updateCheck";
import { exportTextFile } from "@/lib/exportFile";
import { checkpointBackupText, readUpgradeCheckpoint, saveUpgradeCheckpoint } from "@/lib/upgradeSafety";
import { checkForNativeOrDesktopUpdate, getInstalledAppVersion, type AvailableUpdate } from "@/lib/updateCheck";
import { AppLockDialog } from "@/components/habits/AppLockDialog";
import { WidgetSettings } from "./WidgetSettings";
import { FolderBackupSettings } from "./FolderBackupSettings";
import { ArrowLeft } from "lucide-react";
import { useAppLockStore } from "@/lib/habits/lock";
import React, { useCallback, useState, useRef, useMemo, useEffect } from "react";
import {
  Smartphone,
  Palette,
  Sliders,
  Database,
  Info,
  ChevronRight,
  ChevronDown,
  Pencil,
  Check,
  Download,
  Upload,
  FileText,
  ShieldCheck,
  Sparkles,
  Bug,
  Github,
  Lock,
  QrCode,
  X,
  Search,
} from "lucide-react";
import { AppearanceSwitcher } from "@/components/habits/AppearanceSwitcher";
import { useHabitStore, habitActions } from "@/lib/habits/store";
import { THEME_CONFIGS, getStoredTheme } from "@/lib/habits/appearance";
import {
  getPendingHabitReminderStatus,
  notificationPermissionStatus,
  sendTestHabitNotification,
  preciseReminderStatus,
  openPreciseReminderSettings,
  reconcileNativeReminders,
} from "@/lib/habits/reminders";
import { SITE } from "@/lib/site";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Avatar, type AvatarStatus } from "@/components/dithercn/avatar";
import {
  useAvatarProfile,
  AVATAR_FILL_VARIANTS,
  AVATAR_STATUS_VARIANTS,
  AVATAR_BLOOM_VARIANTS,
  PRESET_NAME_SEEDS,
  PRESET_AVATAR_COLORS,
  processCustomAvatarFile,
  type AvatarProfile,
} from "@/lib/habits/avatar";
import {
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
  i18nActions,
} from "@/lib/i18n";
import type { FillVariant, Bloom } from "@/lib/dither";
import { cn } from "@/lib/utils";

export interface ModernSettingsViewProps {
  onExportBackup: () => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExportMarkdown: () => void;
  onExportCsv: () => void;
  onExportTsv?: () => void;
  onExportVault?: () => void;
  onOpenAirGapped?: () => void;
  onOpenVaultSync?: () => void;
  onOpenAppLock?: () => void;
  embedded?: boolean;
}

type ActiveSection =
  | "appearance"
  | "preferences"
  | "data"
  | "widgets"
  | "about"
  | "privacyPolicy"
  | "termsConditions"
  | "requestLanguage"
  | null;

export function ModernSettingsView({
  onExportBackup,
  onFileUpload,
  onExportMarkdown,
  onExportCsv,
  onExportTsv,
  onExportVault,
  onOpenAirGapped,
  onOpenVaultSync,
  onOpenAppLock,
  embedded = false,
}: ModernSettingsViewProps) {
  const [update, setUpdate] = useState<AvailableUpdate | null>(null);
  const [updateStatus, setUpdateStatus] = useState("");
  const checkUpdate = async () => {
    setUpdateStatus("Checking for updates...");
    const result = await checkForNativeOrDesktopUpdate({ force: true });
    setUpdate(result);
    setUpdateStatus(result ? `Version ${result.version} is available` : "No newer release found. If offline, try again when connected.");
  };
  const exportRecovery = async () => {
    try {
      const text = checkpointBackupText();
      if (!text) { setUpdateStatus("No recovery checkpoint is available yet."); return; }
      await exportTextFile(text, "daily-spark-pre-update.json", "application/json", "Pre-update recovery backup");
    } catch { setUpdateStatus("Could not export recovery backup. Your current data is unchanged."); }
  };
  const [category, setCategory] = useState<string | null>(null);
  const { isEnabled: lockEnabled } = useAppLockStore();
  const categoryHeading = useRef<HTMLHeadingElement>(null);
  const returnTile = useRef<string | null>(null);
  const closeCategory = () => {
    setCategory(null);
    requestAnimationFrame(() => returnTile.current && document.getElementById(returnTile.current)?.focus());
  };
  useEffect(() => {
    if (!category) return;
    categoryHeading.current?.focus();
    const goBack = (event: Event) => {
      event.preventDefault();
      closeCategory();
    };
    document.addEventListener("daily-spark-back", goBack);
    return () => document.removeEventListener("daily-spark-back", goBack);
  }, [category]);
  const { settings, habits } = useHabitStore();
  const [activeSection, setActiveSection] = useState<ActiveSection>(null);
  const [profile, updateProfile] = useAvatarProfile();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [draftProfile, setDraftProfile] = useState<AvatarProfile>(profile);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentLang, setCurrentLang] = useState<SupportedLanguage>(() =>
    i18nActions.getLanguage()
  );
  const [searchQuery, setSearchQuery] = useState("");
  const rollingBackups = habitActions.getRollingBackups();

  const openProfileEditor = () => {
    setDraftProfile(profile);
    setIsEditingProfile(true);
  };

  const currentThemeMode = settings.themeMode || getStoredTheme();
  const currentThemeConfig =
    THEME_CONFIGS[currentThemeMode] || THEME_CONFIGS.minimal;

  interface SettingsItem {
    id: string;
    section: ActiveSection;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    statusText?: string;
    keywords: string[];
    action?: () => void;
  }

  interface SettingsGroup {
    title: string;
    description: string;
    items: SettingsItem[];
  }

  const groups: SettingsGroup[] = useMemo(() => {
    return [
      {
        title: "Appearance & App Style",
        description: "Themes, typography, colors, and layout density",
        items: [
          {
            id: "appearance",
            section: "appearance",
            title: "Appearance & App Style",
            subtitle: "Themes, typography, spacing, and icon styles",
            icon: Palette,
            statusText: currentThemeConfig.name,
            keywords: ["theme", "appearance", "dark", "light", "colors", "circadian", "sunset", "palette", "mode", "warmth", "style", "typography", "font", "density", "icons", "size", "layout", "compact"],
          },
        ],
      },
      {
        title: "Habit Preferences",
        description: "Daily reminder alarms, midnight rollover, and security lock",
        items: [
          {
            id: "preferences",
            section: "preferences",
            title: embedded ? "Routine & Preferences" : "Preferences",
            subtitle: "Daily reminders, night owl rollover, and 10 languages",
            icon: Sliders,
            statusText: settings.rolloverHour ? `${settings.rolloverHour}:00 AM (Night Owl)` : "Midnight",
            keywords: ["preferences", "notifications", "reminders", "time", "rollover", "night owl", "language", "circadian", "completed habits", "hide completed", "planner", "tasks", "week start", "calendar", "focus goal", "timer", "quiet hours", "silence reminders"],
          },
          ...(!isTauriDesktop() ? [{ id: "widgets", section: "widgets" as const, title: "Home-screen Widgets", subtitle: "Check in and view progress from your launcher", icon: Smartphone, keywords: ["widget", "home screen", "launcher"] }] : []),
          ...(onOpenAppLock
            ? [
                {
                  id: "appLock",
                  section: null as ActiveSection,
                  title: "App Lock & Security",
                  subtitle: "Protect habits and private notes with PIN or biometrics",
                  icon: Lock,
                  statusText: lockEnabled ? "On" : "Off",
                  keywords: ["lock", "security", "pin", "biometric", "privacy", "fingerprint", "faceid"],
                  action: onOpenAppLock,
                },
              ]
            : []),
        ],
      },
      {
        title: "Data & Backups",
        description: "100% offline-first storage, 5-format exports, and device syncing",
        items: [
          {
            id: "data",
            section: "data",
            title: "Data & Backups",
            subtitle: "5 export formats (JSON, CSV, TSV, Markdown, Vault) and restore",
            icon: Database,
            statusText: "5 Formats",
            keywords: ["data", "backup", "export", "restore", "csv", "tsv", "json", "markdown", "vault", "inspect", "import"],
          },
          ...(onOpenAirGapped
            ? [
                {
                  id: "airGapped",
                  section: null as ActiveSection,
                  title: "Transfer using QR codes",
                  subtitle: "Move an encrypted backup using QR codes",
                  icon: QrCode,
                  statusText: "Offline QR",
                  keywords: ["qr", "sync", "air-gapped", "transfer", "offline", "camera"],
                  action: onOpenAirGapped,
                },
              ]
            : []),
          ...(onOpenVaultSync
            ? [
                {
                  id: "vaultSync",
                  section: null as ActiveSection,
                  title: "Transfer an encrypted backup",
                  subtitle: "Export and import an encrypted file between devices",
                  icon: Sparkles,
                  statusText: "AES-GCM",
                  keywords: ["vault", "peer", "sync", "aes", "encryption", "crdt"],
                  action: onOpenVaultSync,
                },
              ]
            : []),
        ],
      },
      {
        title: "About & Support",
        description: "App details, legal information, and community support",
        items: [
          {
            id: "about",
            section: "about",
            title: "About & Support",
            subtitle: `${getInstalledAppVersion()} • app details, help, and community`,
            icon: Info,
            statusText: getInstalledAppVersion(),
            keywords: ["about", "support", "community", "github", "issues", "bug", "star", "contribute", "version", "license", "privacy", "terms", "mit", "author"],
          },
        ],
      },
    ];
  }, [currentThemeConfig.name, settings.rolloverHour, onOpenAppLock, onOpenAirGapped, onOpenVaultSync, lockEnabled, embedded]);

  const categories = [
    { title: "Appearance", subtitle: "Theme, text, and spacing", icon: Palette, ids: ["appearance"] },
    { title: "Preferences", subtitle: "Reminders, calendar, and language", icon: Sliders, ids: ["preferences"] },
    { title: "Privacy & Security", subtitle: "App lock and privacy controls", icon: Lock, ids: ["appLock"] },
    { title: "Home-screen Widgets", subtitle: "Quick access from your launcher", icon: Smartphone, ids: ["widgets"] },
    { title: "Data & Backups", subtitle: "Export, restore, and manage local data", icon: Database, ids: ["data"] },
    { title: "Device Transfer", subtitle: "Move encrypted backups between devices", icon: QrCode, ids: ["airGapped", "vaultSync"] },
    { title: "About & Support", subtitle: "Version, help, and feedback", icon: Info, ids: ["about"] },
  ].filter((entry) => groups.some((group) => group.items.some((item) => entry.ids.includes(item.id))));
  const openSettingsCategory = (title: string, triggerId: string) => {
    returnTile.current = triggerId;
    if (embedded) {
      setCategory(title);
      return;
    }

    const directSections: Record<string, ActiveSection> = {
      Appearance: "appearance",
      Preferences: "preferences",
      "Home-screen Widgets": "widgets",
      "Data & Backups": "data",
      "About & Support": "about",
    };
    const section = directSections[title];
    if (section) {
      setCategory(null);
      setActiveSection(section);
    } else {
      setCategory(title);
    }
  };
  const closeActiveSection = () => {
    setActiveSection(null);
    if (!embedded) {
      requestAnimationFrame(() => returnTile.current && document.getElementById(returnTile.current)?.focus());
    }
  };
  const settingsDialogClass = (className: string) =>
    cn(className, !embedded && "spark-settings-dialog");
  const categoryItems = category
    ? groups.flatMap((group) => group.items).filter((item) =>
        categories.find((entry) => entry.title === category)?.ids.includes(item.id))
    : [];
  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((group) => {
        const matchingItems = group.items.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.subtitle.toLowerCase().includes(q) ||
            item.keywords.some((k) => k.toLowerCase().includes(q))
        );
        return {
          ...group,
          items: matchingItems,
        };
      })
      .filter((group) => group.items.length > 0);
  }, [groups, searchQuery]);

  const resolveAvatarColor = (name: string): string => {
    if (name in PRESET_AVATAR_COLORS) {
      return PRESET_AVATAR_COLORS[name as keyof typeof PRESET_AVATAR_COLORS];
    }
    return currentThemeConfig?.accent || "orange";
  };

  const [testNotificationStatus, setTestNotificationStatus] = useState<string | null>(null);
  const [permission, setPermission] = useState<Awaited<ReturnType<typeof notificationPermissionStatus>>>();
  const [preciseTiming, setPreciseTiming] = useState<Awaited<ReturnType<typeof preciseReminderStatus>>>();
  const [pendingReminders, setPendingReminders] = useState<Awaited<ReturnType<typeof getPendingHabitReminderStatus>>>();
  const [reminderDiagnosticsError, setReminderDiagnosticsError] = useState<string | null>(null);
  const [refreshingReminderDiagnostics, setRefreshingReminderDiagnostics] = useState(false);
  const refreshReminderDiagnostics = useCallback(async () => {
    setRefreshingReminderDiagnostics(true);
    setReminderDiagnosticsError(null);
    setPendingReminders(undefined);
    try {
      const [permissionStatus, preciseStatus, pendingStatus] = await Promise.all([
        notificationPermissionStatus(),
        preciseReminderStatus(),
        getPendingHabitReminderStatus(),
      ]);
      setPermission(permissionStatus);
      setPreciseTiming(preciseStatus);
      setPendingReminders(pendingStatus);
    } catch (error) {
      console.error("[settings] Failed to read pending reminder status:", error);
      setReminderDiagnosticsError("Could not read the device's pending reminder schedule.");
    } finally {
      setRefreshingReminderDiagnostics(false);
    }
  }, []);
  useEffect(() => {
    if (activeSection !== "preferences") return;
    const refresh = () => { void refreshReminderDiagnostics(); };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [activeSection, settings.enabled, refreshReminderDiagnostics]);

  const handleCustomImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await processCustomAvatarFile(file, 192);
      if (isEditingProfile) {
        setDraftProfile((prev) => ({ ...prev, customImage: dataUrl }));
      } else {
        updateProfile({ customImage: dataUrl });
      }
    } catch (err) {
      console.error("Failed to process custom image:", err);
    }
    if (e.target) {
      e.target.value = "";
    }
  };

  const handleSendTestNotification = async () => {
    setTestNotificationStatus("Sending...");
    try {
      const sent = await sendTestHabitNotification();
      setPermission(await notificationPermissionStatus());
      setTestNotificationStatus(sent ? "Sent! ✓" : "Permission denied");
      setTimeout(() => setTestNotificationStatus(null), 3000);
    } catch (err) {
      console.error("Test notification error:", err);
      setTestNotificationStatus("Failed");
      setTimeout(() => setTestNotificationStatus(null), 3000);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = draftProfile.name.trim() || "Daily Spark";
    updateProfile({
      name: cleanName,
      fill: draftProfile.fill,
      status: draftProfile.status,
      shape: draftProfile.shape,
      bloom: draftProfile.bloom || "low",
      customImage: draftProfile.customImage,
    });
    setIsEditingProfile(false);
  };

  return (
    <div className={cn("w-full mx-auto px-1 sm:px-2 py-4 space-y-6", !embedded ? "spark-settings-view max-w-xl lg:max-w-none lg:grid lg:grid-cols-12 lg:gap-8 lg:space-y-0" : "max-w-xl")}>
      {/* Hidden file input for uploading custom avatar photo */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleCustomImageUpload}
        className="hidden"
        aria-hidden="true"
      />

      {/* Left Column (Profile & Identity on Desktop) */}
      <div hidden={Boolean(category)} className={cn("space-y-4", !embedded && "lg:col-span-5 xl:col-span-4")}>
        {/* 1. Ultra-Minimalist Profile Header */}
        <div className={cn("flex items-center gap-4 text-left pt-2 lg:flex-col lg:text-center", !embedded && "lg:rounded-3xl lg:border lg:border-white/10 lg:bg-surface/90 lg:p-6 lg:backdrop-blur-md")}>
          <div
            className="relative group cursor-pointer"
            onClick={openProfileEditor}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openProfileEditor();
              }
            }}
            aria-label="Edit Profile & Avatar"
          >
            <div className="size-14 shrink-0 lg:size-24 rounded-full border-2 border-white/10 bg-surface-2 p-1 shadow-xl overflow-hidden flex items-center justify-center transition-transform hover:scale-105 relative">
              {profile.customImage ? (
                <div className="relative size-full">
                  <img
                    src={profile.customImage}
                    alt={profile.name}
                    className={cn(
                      "size-full object-cover",
                      profile.shape === "circle" ? "rounded-full" : "rounded-2xl"
                    )}
                  />
                  <span
                    className={cn(
                      "absolute bottom-0.5 right-0.5 size-3.5 rounded-full ring-2 ring-background",
                      profile.status === "online" && "bg-emerald-400",
                      profile.status === "away" && "bg-amber-400",
                      profile.status === "busy" && "bg-rose-500",
                      profile.status === "offline" && "bg-neutral-500"
                    )}
                    aria-hidden="true"
                  />
                </div>
              ) : (
                <Avatar
                  name={profile.name}
                  label={profile.name}
                  size={48}
                  shape={profile.shape}
                  fill={profile.fill}
                  status={profile.status}
                  color={resolveAvatarColor(profile.name)}
                  bloom={profile.bloom || "low"}
                />
              )}
            </div>
            {/* Single edit pencil badge at bottom-right */}
            <span
              className="absolute bottom-0 right-0 size-7 sm:size-8 rounded-full bg-ember text-[var(--ember-foreground,#FFFFFF)] grid place-items-center shadow-lg border-2 border-background transition-transform group-hover:scale-110"
              aria-hidden="true"
            >
              <Pencil className="size-3.5 text-current" />
            </span>
          </div>

          <div className="min-w-0">
          {/* Username */}
          <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground tracking-normal">
            {profile.name}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5 capitalize">
            {profile.status} · {currentThemeConfig.name} theme
          </p>
          </div>
        </div>
      </div>

      {/* Right Column (Settings Sections on Desktop) */}
      <div className={cn("min-w-0 space-y-5", !embedded && (category ? "lg:col-span-12" : "lg:col-span-7 xl:col-span-8"))}>
        {category && (
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" onClick={closeCategory} aria-label="Back to settings">
              <ArrowLeft aria-hidden="true" />
            </Button>
            <h2 ref={categoryHeading} tabIndex={-1} className="min-w-0 break-words text-xl font-semibold">{category}</h2>
          </div>
        )}
        {!category && (
          <div className="space-y-3">
            {embedded ? (
              <>
                <h2 className="font-display text-2xl font-bold text-foreground">Settings</h2>
                <button
                  type="button"
                  onClick={() => setActiveSection("appearance")}
                  className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-left hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ember"
                >
                  <Palette className="size-5 shrink-0 text-ember" aria-hidden="true" />
                  <span className="min-w-0 flex-1 break-words font-semibold">App theme</span>
                  <span className="text-sm text-muted-foreground">{currentThemeConfig.name}</span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </button>
              </>
            ) : (
              <div>
                <h2 className="font-display text-2xl font-bold text-foreground">Settings</h2>
              </div>
            )}
          </div>
        )}
        {/* Search Bar for Quick Navigation */}
        <div className="relative" hidden={Boolean(category)}>
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-faint" />
          <Input
            id="settings-search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search settings"
            placeholder="Search settings"
            className="h-11 pl-10 pr-9 rounded-2xl bg-surface/90 border border-border/40 text-xs font-medium placeholder:text-faint focus-visible:ring-ember shadow-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-faint hover:text-foreground cursor-pointer"
              aria-label="Clear search"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {category === "Privacy & Security" && <AppLockDialog open inline onOpenChange={() => {}} />}
        {category === "Home-screen Widgets" && <WidgetSettings />}
        {/* Filtered Sections */}
        {!category && !searchQuery.trim() ? (
          embedded ? (
            <div className="grid grid-cols-1 gap-3" aria-label="Settings sections">
              {categories.map(({ title, icon: Icon }) => (
                <button key={title} id={`settings-tile-${title.replace(/[^a-z]+/gi, "-").toLowerCase()}`} type="button" onClick={(event) => {
                  openSettingsCategory(title, event.currentTarget.id);
                }} className={cn(
                  "flex min-h-14 min-w-0 items-center gap-3 rounded-2xl border border-border bg-surface p-3 text-left hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ember sm:p-4",
                  currentThemeMode === "expressive" && "rounded-3xl bg-surface-2",
                )}>
                  <Icon className="size-6 shrink-0 text-ember" aria-hidden="true" />
                  <span className="min-w-0 flex-1 break-words font-semibold leading-tight [overflow-wrap:anywhere]">{title}</span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </button>
              ))}
            </div>
          ) : (
            <div className="spark-settings-directory" role="group" aria-label="Settings sections">
              {categories.map(({ title, subtitle, icon: Icon }) => (
                <button key={title} id={`settings-tile-${title.replace(/[^a-z]+/gi, "-").toLowerCase()}`} type="button" onClick={(event) => {
                  openSettingsCategory(title, event.currentTarget.id);
                }} className="spark-settings-row group">
                  <span className="spark-settings-icon" aria-hidden="true"><Icon className="size-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-sm font-semibold leading-tight text-foreground">{title}</span>
                    <span className="mt-0.5 block break-words text-xs leading-snug text-muted-foreground">{subtitle}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-ember" aria-hidden="true" />
                </button>
              ))}
            </div>
          )
        ) : !category && filteredGroups.length === 0 ? (
          <div className="p-8 text-center rounded-3xl border border-border/40 bg-surface/80 space-y-2">
            <p className="text-sm font-semibold text-foreground">No settings found</p>
            <p className="text-xs text-muted-foreground">
              No settings match &ldquo;{searchQuery}&rdquo;. Try searching for theme, backup, or rollover.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSearchQuery("")}
              className="rounded-full text-xs mt-1"
            >
              Clear search
            </Button>
          </div>
        ) : (
          (category
            ? [{
                title: "",
                description: "",
                items: category === "Privacy & Security" || category === "Home-screen Widgets" ? [] : categoryItems,
              }].filter((group) => group.items.length > 0)
            : filteredGroups
          ).map((group) => (
            <section key={group.title} className="space-y-1.5">
              <div className="flex items-center justify-between px-2 pt-1">
                <p className="text-[11.5px] font-bold uppercase tracking-wider text-faint">
                  {group.title}
                </p>
                <span className="text-[11px] text-faint hidden sm:inline">
                  {group.description}
                </span>
              </div>
              <div className="rounded-2xl sm:rounded-3xl border border-border/40 bg-surface/90 backdrop-blur-md shadow-sm overflow-hidden divide-y divide-border/20">
                {group.items.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (item.action) {
                          item.action();
                        } else if (item.section) {
                          returnTile.current = "settings-search";
                          setActiveSection(item.section);
                        }
                      }}
                      className="group flex w-full items-center justify-between p-3.5 sm:p-4 text-left transition-colors hover:bg-surface-2/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 min-w-0 pr-2">
                        <span className="grid size-9 sm:size-10 shrink-0 place-items-center rounded-xl bg-surface-2/90 border border-border/40 text-foreground/80 transition-colors group-hover:text-ember group-hover:border-ember/30 group-hover:bg-ember/5">
                          <IconComponent className="size-4.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-sans text-[14.5px] sm:text-[15.5px] font-semibold text-foreground leading-tight break-words">
                            {item.title}
                          </p>
                          <p className="font-sans text-xs text-muted-foreground mt-0.5 break-words">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs shrink-0 pl-1">
                        {item.statusText && (
                          <span className="capitalize font-semibold text-faint hidden xs:inline text-[11.5px] rounded-full bg-surface-2 px-2.5 py-0.5 border border-border/30">
                            {item.statusText}
                          </span>
                        )}
                        <ChevronRight className="size-4 text-faint" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </div>

      {/* MODAL: Unified Profile & Avatar Customizer */}
      <Dialog open={isEditingProfile} onOpenChange={setIsEditingProfile}>
        <DialogContent className={settingsDialogClass("max-w-md rounded-3xl border border-white/10 bg-surface p-6 max-h-[90vh] overflow-y-auto space-y-5")}>
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">Edit Profile &amp; Avatar</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Customize your display name and dithercn avatar, or upload a custom photo.
            </DialogDescription>
          </DialogHeader>

          {/* Live Centering Avatar Preview */}
          <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-surface-2 border border-white/5 space-y-2">
            <div className="p-1 rounded-full border border-white/10 shadow-lg relative size-24 overflow-hidden flex items-center justify-center">
              {draftProfile.customImage ? (
                <img
                  src={draftProfile.customImage}
                  alt={draftProfile.name}
                  className={cn(
                    "size-full object-cover",
                    draftProfile.shape === "circle" ? "rounded-full" : "rounded-2xl"
                  )}
                />
              ) : (
                <Avatar
                  name={draftProfile.name}
                  label={draftProfile.name}
                  size={96}
                  shape={draftProfile.shape}
                  fill={draftProfile.fill}
                  status={draftProfile.status}
                  color={resolveAvatarColor(draftProfile.name)}
                  bloom={draftProfile.bloom || "low"}
                />
              )}
            </div>

            {/* Remove photo button if custom image exists */}
            {draftProfile.customImage && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setDraftProfile((prev) => ({ ...prev, customImage: undefined }))}
                className="text-xs text-rose-400 hover:text-rose-300 h-7 px-2.5 gap-1.5 font-medium"
              >
                <X className="size-3" />
                <span>Remove Photo</span>
              </Button>
            )}
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            {/* 1. Name Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground flex items-center justify-between">
                <span>Display Name / Seed</span>
                <span className="text-[10px] text-muted-foreground">Updates face live</span>
              </label>
              <Input
                value={draftProfile.name}
                onChange={(e) =>
                  setDraftProfile((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Enter display name..."
                maxLength={24}
                className="h-10 rounded-xl bg-surface-2 border-border/50 text-foreground"
              />
            </div>

            {/* 2. Avatar Presets & Photo */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground block">
                Avatar Presets &amp; Photo
              </label>
              <div className="flex items-center gap-2 flex-wrap pt-0.5">
                {PRESET_NAME_SEEDS.map((seed) => {
                  const isSelected = draftProfile.name === seed && !draftProfile.customImage;
                  return (
                    <button
                      key={seed}
                      type="button"
                      onClick={() =>
                        setDraftProfile((prev) => ({
                          ...prev,
                          name: seed,
                          customImage: undefined,
                        }))
                      }
                      className={cn(
                        "p-0.5 rounded-full border-2 transition-all hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember cursor-pointer",
                        isSelected
                          ? "border-ember shadow-md scale-105 ring-2 ring-ember/30"
                          : "border-white/10 opacity-80 hover:opacity-100"
                      )}
                      title={`Select ${seed} (${PRESET_AVATAR_COLORS[seed]})`}
                      aria-label={`Select ${seed} avatar`}
                    >
                      <Avatar
                        name={seed}
                        label={seed}
                        size={34}
                        shape="circle"
                        fill={draftProfile.fill}
                        color={PRESET_AVATAR_COLORS[seed]}
                        bloom="low"
                      />
                    </button>
                  );
                })}

                {/* '+' Button to upload custom picture */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "size-9 rounded-full border-2 border-dashed border-white/20 hover:border-ember bg-white/[0.04] hover:bg-white/[0.08] flex items-center justify-center cursor-pointer transition-all hover:scale-110 text-muted-foreground hover:text-ember focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember",
                    draftProfile.customImage && "border-ember text-ember bg-ember/10"
                  )}
                  title="Upload photo image"
                  aria-label="Upload photo image"
                >
                  <span className="font-bold text-lg leading-none select-none">+</span>
                </button>
              </div>
            </div>

            {/* 2. Selectable Fill Style */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground block">
                Fill Style (dithercn)
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {AVATAR_FILL_VARIANTS.map((fill) => (
                  <button
                    key={fill}
                    type="button"
                    onClick={() => setDraftProfile((prev) => ({ ...prev, fill }))}
                    className={cn(
                      "flex flex-col items-center justify-center p-2 rounded-xl border text-xs capitalize transition-all cursor-pointer",
                      draftProfile.fill === fill
                        ? "bg-ember/15 border-ember text-ember font-bold shadow-sm"
                        : "bg-surface-2 border-white/5 text-muted-foreground hover:bg-white/5 hover:text-foreground"
                    )}
                  >
                    <span className="text-[12px]">{fill}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Presence Status Dot */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground block">
                Presence Status Dot
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {AVATAR_STATUS_VARIANTS.map((status) => {
                  const dotColor =
                    status === "online"
                      ? "bg-emerald-400"
                      : status === "away"
                      ? "bg-amber-400"
                      : status === "busy"
                      ? "bg-rose-500"
                      : "bg-neutral-500";
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setDraftProfile((prev) => ({ ...prev, status }))}
                      className={cn(
                        "flex items-center justify-center gap-1.5 py-2 px-1 rounded-xl border text-xs capitalize transition-all cursor-pointer",
                        draftProfile.status === status
                          ? "bg-ember/15 border-ember text-foreground font-bold shadow-sm"
                          : "bg-surface-2 border-white/5 text-muted-foreground hover:bg-white/5 hover:text-foreground"
                      )}
                    >
                      <span className={cn("size-2 rounded-full", dotColor)} />
                      <span className="text-[11px]">{status}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Shape Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground block">
                Avatar Shape
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["circle", "square"] as const).map((shape) => (
                  <button
                    key={shape}
                    type="button"
                    onClick={() => setDraftProfile((prev) => ({ ...prev, shape }))}
                    className={cn(
                      "py-2 px-3 rounded-xl border text-xs capitalize transition-all cursor-pointer",
                      draftProfile.shape === shape
                        ? "bg-ember/15 border-ember text-ember font-bold shadow-sm"
                        : "bg-surface-2 border-white/5 text-muted-foreground hover:bg-white/5 hover:text-foreground"
                    )}
                  >
                    {shape === "circle" ? "Circle" : "Rounded Square"}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. Bloom Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground block">
                Bloom Glow
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {AVATAR_BLOOM_VARIANTS.map((bloom) => (
                  <button
                    key={bloom}
                    type="button"
                    onClick={() => setDraftProfile((prev) => ({ ...prev, bloom }))}
                    className={cn(
                      "py-2 px-2 rounded-xl border text-xs capitalize transition-all cursor-pointer",
                      draftProfile.bloom === bloom
                        ? "bg-ember/15 border-ember text-ember font-bold shadow-sm"
                        : "bg-surface-2 border-white/5 text-muted-foreground hover:bg-white/5 hover:text-foreground"
                    )}
                  >
                    {bloom}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-3 border-t border-white/5">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsEditingProfile(false)}
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-ember text-white font-semibold shadow-md">
                Save Avatar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL: Appearance & App Style Sub-Screen */}
      <Dialog
        open={activeSection === "appearance"}
        onOpenChange={(open) => !open && closeActiveSection()}
      >
        <DialogContent className={settingsDialogClass("max-w-lg rounded-3xl border border-white/10 bg-surface p-6 max-h-[85vh] overflow-y-auto")}>
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">Appearance</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Choose a theme, then switch to App Style for typography, density, and icon preferences.
            </DialogDescription>
          </DialogHeader>
          <div className="pt-2">
            <AppearanceSwitcher
              embedded={embedded}
              defaultTab="appearance"
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL: Preferences Sub-Screen */}
      <Dialog
        open={activeSection === "preferences"}
        onOpenChange={(open) => !open && closeActiveSection()}
      >
        <DialogContent className={settingsDialogClass("max-w-lg max-h-[85vh] overflow-x-hidden overflow-y-auto rounded-3xl border border-white/10 bg-surface p-6 space-y-4")}>
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">Preferences</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Manage reminders, the calendar, and your app language.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            {/* 10+ Languages Selector */}
            <div className="flex min-w-0 items-center justify-between gap-3 p-3.5 rounded-2xl bg-surface-2 border border-white/5 max-sm:flex-col max-sm:items-stretch">
              <div className="min-w-0">
                <p className="font-semibold text-sm">Language</p>
                <p className="text-xs text-muted-foreground">Supported across 10 languages</p>
              </div>
              <select
                value={currentLang}
                onChange={(e) => {
                  const lang = e.target.value as SupportedLanguage;
                  setCurrentLang(lang);
                  i18nActions.setLanguage(lang);
                }}
                className="h-11 min-w-0 max-w-full px-3 rounded-xl bg-surface border border-border/40 text-xs font-semibold text-foreground cursor-pointer focus:outline-none focus:ring-2 focus:ring-ember max-sm:w-full"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName} ({lang.label})
                  </option>
                ))}
              </select>
            </div>

            {/* Non-breaking "Request a Language" button */}
            <button
              type="button"
              onClick={() => setActiveSection("requestLanguage")}
              className="w-full flex items-center justify-between p-3 rounded-xl border border-dashed border-white/10 hover:border-ember/40 bg-white/[0.02] hover:bg-white/[0.04] text-xs text-muted-foreground hover:text-foreground transition-colors text-left"
            >
              <span>Missing your language? Request a translation</span>
              <ChevronRight className="size-3.5 text-faint shrink-0" />
            </button>

            {/* Solar Circadian Warmth */}
            <div className="flex min-w-0 items-center justify-between gap-3 p-3.5 rounded-2xl bg-surface-2 border border-white/5">
              <div>
                <p className="font-semibold text-sm">Solar Circadian Warmth</p>
                <p className="text-xs text-muted-foreground">Gentle sunset glow reduction at night</p>
              </div>
              <Switch
                checked={settings.solarCircadianGlide !== false}
                onCheckedChange={(checked) =>
                  habitActions.updateSettings({ solarCircadianGlide: checked })
                }
              />
            </div>

            {/* Daily Habit Reminders */}
            <div className="flex min-w-0 items-center justify-between gap-3 p-3.5 rounded-2xl bg-surface-2 border border-white/5">
              <div>
                <p className="font-semibold text-sm">Daily Habit Reminders</p>
                <p className="text-xs text-muted-foreground">
                  Local device notification at {settings.defaultTime || "20:00"}
                </p>
              </div>
              <Switch
                checked={Boolean(settings.enabled)}
                onCheckedChange={(checked) =>
                  habitActions.updateSettings({ enabled: checked })
                }
              />
            </div>

            <div className="flex min-w-0 items-center justify-between gap-3 p-3.5 rounded-2xl bg-surface-2 border border-white/5 max-sm:flex-col max-sm:items-stretch">
              <div className="min-w-0">
                <p className="font-semibold text-sm">Reminder Time</p>
                <p className="text-xs text-muted-foreground">Used as the default for habit reminders</p>
              </div>
              <Input
                type="time"
                value={settings.defaultTime || "20:00"}
                onChange={(event) => habitActions.updateSettings({ defaultTime: event.target.value || "20:00" })}
                className="h-11 w-28 max-w-full rounded-xl border-border/40 bg-surface px-2 text-xs font-semibold max-sm:w-full"
                aria-label="Default reminder time"
              />
            </div>

            <div className="flex min-w-0 items-center justify-between gap-3 p-3.5 rounded-2xl bg-surface-2 border border-white/5 max-sm:flex-col max-sm:items-stretch">
              <div className="min-w-0">
                <p className="font-semibold text-sm">Pre-task Reminder</p>
                <p className="text-xs text-muted-foreground">Notify before each scheduled habit time</p>
              </div>
              <select
                value={settings.preTaskReminderOffsetMinutes ?? 0}
                onChange={(event) => habitActions.updateSettings({ preTaskReminderOffsetMinutes: Number(event.target.value) })}
                className="h-11 min-w-0 max-w-full px-3 rounded-xl bg-surface border border-border/40 text-xs font-semibold text-foreground cursor-pointer focus:outline-none focus:ring-2 focus:ring-ember shrink-0 sm:ml-3 max-sm:w-full"
                aria-label="Pre-task reminder offset"
              >
                <option value={0}>Off</option>
                <option value={5}>5 minutes before</option>
                <option value={10}>10 minutes before</option>
                <option value={15}>15 minutes before</option>
                <option value={30}>30 minutes before</option>
                <option value={60}>1 hour before</option>
              </select>
            </div>

            <label className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-2 p-3.5">
              <span className="text-sm font-semibold">Show day planner on Today</span>
              <Switch checked={settings.todayPlannerEnabled === true} onCheckedChange={(checked) => habitActions.updateSettings({ todayPlannerEnabled: checked })} />
            </label>
            <label className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface-2 p-3.5">
              <span className="text-sm font-semibold">Completed habits on Today</span>
              <select
                className="min-h-11 max-w-full rounded-xl border border-border bg-surface px-3 text-sm"
                value={settings.todayCompletedDisplay ?? "show"}
                onChange={(event) => {
                  const value = event.target.value;
                  if (value === "show" || value === "last" || value === "hide") {
                    habitActions.updateSettings({ todayCompletedDisplay: value });
                  }
                }}
              >
                <option value="show">Show</option>
                <option value="last">Move to bottom</option>
                <option value="hide">Hide</option>
              </select>
            </label>

            <label className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface-2 p-3.5">
              <span className="text-sm font-semibold">Calendar week starts on</span>
              <select className="min-h-11 max-w-full rounded-xl border border-border bg-surface px-3 text-sm"
                value={settings.weekStartsOn === 0 || settings.weekStartsOn === 6 ? settings.weekStartsOn : 1}
                onChange={(event) => {
                  const day = Number(event.target.value);
                  if (day === 0 || day === 1 || day === 6) habitActions.updateSettings({ weekStartsOn: day });
                }}>
                <option value={1}>Monday</option>
                <option value={0}>Sunday</option>
                <option value={6}>Saturday</option>
              </select>
            </label>

            <label className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface-2 p-3.5">
              <span className="text-sm font-semibold">Daily focus goal</span>
              <select className="min-h-11 max-w-full rounded-xl border border-border bg-surface px-3 text-sm"
                value={settings.focusDailyGoal ?? 0}
                onChange={(event) => habitActions.updateSettings({ focusDailyGoal: Number(event.target.value) })}>
                <option value={0}>No goal</option>
                {[15, 25, 30, 50, 60, 90].map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
              </select>
            </label>

            <div className="space-y-2 rounded-2xl border border-border bg-surface-2 p-3.5">
              <label className="flex min-h-11 items-center justify-between gap-3 text-sm font-semibold">
                Silence reminders after a check-in
                <Switch checked={settings.muteCompletedReminders === true} onCheckedChange={(checked) => habitActions.updateSettings({ muteCompletedReminders: checked })} />
              </label>
              <label className="flex min-h-11 items-center justify-between gap-3 text-sm font-semibold">
                Quiet hours
                <Switch checked={settings.quietHoursEnabled === true} onCheckedChange={(checked) => habitActions.updateSettings({ quietHoursEnabled: checked })} />
              </label>
              {settings.quietHoursEnabled && (
                <div className="flex flex-wrap gap-3">
                  <label className="text-sm">Start <Input type="time" value={settings.quietHoursStart ?? "22:00"} onChange={(event) => habitActions.updateSettings({ quietHoursStart: event.target.value || "22:00" })} /></label>
                  <label className="text-sm">End <Input type="time" value={settings.quietHoursEnd ?? "07:00"} onChange={(event) => habitActions.updateSettings({ quietHoursEnd: event.target.value || "07:00" })} /></label>
                </div>
              )}
            </div>

            <details className="rounded-2xl border border-border/50 bg-surface-2/50 px-3.5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember [&::-webkit-details-marker]:hidden">
                Reminder troubleshooting
                <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </summary>
              <div className="space-y-3 pb-3.5">
                <div className="flex min-w-0 items-center justify-between gap-3 p-3.5 rounded-2xl bg-surface-2 border border-white/5 max-sm:flex-col max-sm:items-stretch">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">Test notification</p>
                    <p className="text-xs text-muted-foreground">
                      {permission === "granted" ? "Notifications are allowed on this device."
                        : permission === "denied" ? "Notifications are blocked. Allow them in Android app settings."
                        : permission === "prompt" ? "Android will ask for permission before sending a test."
                        : permission === "unavailable" ? "Reminders are available in the installed Android app. Desktop background reminders are not supported yet."
                        : "Checking notification permission…"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSendTestNotification}
                    disabled={permission === "unavailable" || testNotificationStatus === "Sending..."}
                    className="h-11 rounded-xl border-white/10 text-xs font-semibold hover:bg-white/5 max-sm:w-full"
                  >
                    {testNotificationStatus || "Send Test"}
                  </Button>
                </div>

                <section className="min-w-0 space-y-3 rounded-2xl border border-white/5 bg-surface-2 p-3.5" aria-label="Reminder diagnostics" aria-live="polite">
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm">Scheduled reminders</p>
                      <p className="text-xs text-muted-foreground">
                        {pendingReminders === undefined
                          ? "Checking the device schedule…"
                          : pendingReminders === null
                            ? "Pending reminder details are available in the installed app."
                            : pendingReminders.count === 0
                              ? "No habit reminders are currently pending on the device."
                              : `${pendingReminders.count} habit reminder${pendingReminders.count === 1 ? "" : "s"} currently pending on the device.`}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void refreshReminderDiagnostics()}
                      disabled={refreshingReminderDiagnostics}
                      className="min-h-11 rounded-xl text-xs max-sm:w-full"
                    >
                      {refreshingReminderDiagnostics ? "Refreshing…" : "Refresh status"}
                    </Button>
                  </div>
                  {pendingReminders && pendingReminders.count > 0 && (
                    pendingReminders.nextAt ? (
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        Next queued reminder: <span className="font-semibold text-foreground">
                          {new Intl.DateTimeFormat(undefined, {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          }).format(pendingReminders.nextAt)}
                        </span>
                      </p>
                    ) : (
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        The device reports pending reminders, but no future scheduled time could be read.
                      </p>
                    )
                  )}
                  {reminderDiagnosticsError && (
                    <p role="alert" className="text-xs leading-relaxed text-destructive">
                      {reminderDiagnosticsError}
                    </p>
                  )}
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Android may delay reminders and snoozes while the phone is idle.
                  </p>
                </section>

                {preciseTiming && preciseTiming !== "unavailable" && <div className="space-y-3 rounded-2xl border border-white/5 bg-surface-2 p-3.5">
                  <p className="text-sm font-semibold">Precise reminder timing</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">{preciseTiming === "granted" ? "Precise timing is allowed. Quiet hours and Do Not Disturb still apply; Android's Doze delivery limit can still defer a 5-minute snooze." : "Android may delay reminders and snoozes. Allow alarms and reminders for more accurate timing, including while the screen is off. Doze may still defer alarms."}</p>
                  <Button type="button" variant="outline" className="min-h-11 h-auto whitespace-normal rounded-xl text-xs max-sm:w-full" onClick={async()=>{
                    try {
                      await openPreciseReminderSettings();
                      await reconcileNativeReminders(habits, settings);
                      await refreshReminderDiagnostics();
                    } catch (error) {
                      console.error("[settings] Could not open precise reminder settings:", error);
                      setTestNotificationStatus("Could not open timing settings. Try again.");
                    }
                  }}>Timing settings</Button>
                </div>}

              </div>
            </details>

            {/* Day boundary */}
            <div className="flex min-w-0 items-center justify-between gap-3 p-3.5 rounded-2xl bg-surface-2 border border-white/5 max-sm:flex-col max-sm:items-stretch">
              <div className="min-w-0">
                <p className="font-semibold text-sm">Day Rollover (Night Owl)</p>
                <p className="text-xs text-muted-foreground">
                  Keep yesterday&apos;s habits active until chosen hour
                </p>
              </div>
              <select
                value={settings.rolloverHour ?? 0}
                onChange={(e) =>
                  habitActions.updateSettings({ rolloverHour: Number(e.target.value) })
                }
                className="h-11 min-w-0 max-w-full px-3 rounded-xl bg-surface border border-border/40 text-xs font-semibold text-foreground cursor-pointer focus:outline-none focus:ring-2 focus:ring-ember shrink-0 sm:ml-3 max-sm:w-full"
              >
                <option value={0}>Midnight (12:00 AM)</option>
                <option value={1}>1:00 AM</option>
                <option value={2}>2:00 AM</option>
                <option value={3}>3:00 AM (Night Owl)</option>
                <option value={4}>4:00 AM</option>
                <option value={5}>5:00 AM</option>
              </select>
            </div>

          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL: Request a Language */}
      <Dialog
        open={activeSection === "requestLanguage"}
        onOpenChange={(open) => !open && setActiveSection("preferences")}
      >
        <DialogContent className={settingsDialogClass("max-w-md rounded-3xl border border-white/10 bg-surface p-6 space-y-4")}>
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">Request a Language</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Daily Spark is open-source and community translated.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
            <p>
              We currently ship built-in dictionaries for:
            </p>
            <div className="flex flex-wrap gap-1.5 py-1">
              {SUPPORTED_LANGUAGES.map((l) => (
                <span
                  key={l.code}
                  className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-xs font-medium text-foreground"
                >
                  {l.nativeName} ({l.code})
                </span>
              ))}
            </div>
            <p>
              To suggest another language or contribute translations, open an issue or pull request on our GitHub repository.
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setActiveSection("preferences")}
            >
              Close
            </Button>
            <a
              href={`${SITE.issues}/new?title=Language+Request&body=Please+add+support+for+language:`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-ember text-white text-xs font-semibold hover:bg-ember/90 transition-colors shadow-sm"
            >
              Request on GitHub
            </a>
          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL: Data & Backups Sub-Screen (5 Formats) */}
      <Dialog
        open={activeSection === "data"}
        onOpenChange={(open) => !open && closeActiveSection()}
      >
        <DialogContent className={settingsDialogClass("max-w-lg rounded-3xl border border-white/10 bg-surface p-6 space-y-4")}>
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">Data &amp; Backups</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Your habits never touch a server. Export 5 reliable formats anytime.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 pt-2">
            {/* Format 1: Full JSON Backup */}
            <button
              type="button"
              onClick={onExportBackup}
              className="flex w-full items-center gap-3 rounded-2xl p-3 bg-surface-2 border border-white/5 hover:bg-white/[0.04] text-left transition-colors cursor-pointer"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-ember-soft text-ember">
                <Download className="size-4" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">Export Full Backup (.json)</p>
                <p className="text-xs text-muted-foreground">
                  Complete history, logs, habits, and private notes
                </p>
              </div>
              <ChevronRight className="size-4 text-faint" />
            </button>

            {/* Format 2: CSV Habits & Notes */}
            <button
              type="button"
              onClick={onExportCsv}
              data-testid="export-csv-btn"
              className="flex w-full items-center gap-3 rounded-2xl p-3 bg-surface-2 border border-white/5 hover:bg-white/[0.04] text-left transition-colors cursor-pointer"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-ember-soft text-ember">
                <Download className="size-4" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">Export Habits CSV (.csv)</p>
                <p className="text-xs text-muted-foreground">
                  Spreadsheet-friendly records for Excel, Numbers, or Sheets
                </p>
              </div>
              <ChevronRight className="size-4 text-faint" />
            </button>

            {/* Format 3: TSV Habits & Notes */}
            <button
              type="button"
              onClick={onExportTsv || onExportCsv}
              className="flex w-full items-center gap-3 rounded-2xl p-3 bg-surface-2 border border-white/5 hover:bg-white/[0.04] text-left transition-colors cursor-pointer"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-ember-soft text-ember">
                <Download className="size-4" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">Export Habits &amp; Notes TSV (.tsv)</p>
                <p className="text-xs text-muted-foreground">
                  Tab-separated data for database imports and data science
                </p>
              </div>
              <ChevronRight className="size-4 text-faint" />
            </button>

            {/* Format 4: Markdown Summary */}
            <button
              type="button"
              onClick={onExportMarkdown}
              className="flex w-full items-center gap-3 rounded-2xl p-3 bg-surface-2 border border-white/5 hover:bg-white/[0.04] text-left transition-colors cursor-pointer"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-ember-soft text-ember">
                <FileText className="size-4" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">Export Markdown Summary (.md)</p>
                <p className="text-xs text-muted-foreground">
                  Readable report for Obsidian, Notion, or Logseq
                </p>
              </div>
              <ChevronRight className="size-4 text-faint" />
            </button>

            {/* Format 5: Encrypted Vault (.vault) */}
            <button
              type="button"
              onClick={onExportVault || onOpenVaultSync}
              className="flex w-full items-center gap-3 rounded-2xl p-3 bg-surface-2 border border-white/5 hover:bg-white/[0.04] text-left transition-colors cursor-pointer"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-ember-soft text-ember">
                <ShieldCheck className="size-4" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">Export Encrypted Vault (.vault)</p>
                <p className="text-xs text-muted-foreground">
                  Zero-knowledge AES-GCM-256 encrypted package
                </p>
              </div>
              <ChevronRight className="size-4 text-faint" />
            </button>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-surface-2 border border-white/5">
              <div>
                <p className="font-semibold text-sm">Automatic Local Snapshots</p>
                <p className="text-xs text-muted-foreground">Keep up to seven daily recovery snapshots on this device</p>
              </div>
              <Switch
                checked={settings.autoBackupHistoryEnabled !== false}
                onCheckedChange={(checked) => habitActions.updateSettings({ autoBackupHistoryEnabled: checked })}
                aria-label="Automatic local snapshots"
              />
            </div>

            <FolderBackupSettings />

            {rollingBackups.length > 0 && (
              <div className="space-y-2 rounded-2xl bg-surface-2 border border-white/5 p-3">
                <p className="text-sm font-semibold">Restore History</p>
                {rollingBackups.map((snapshot, index) => (
                  <button
                    key={snapshot.timestamp}
                    type="button"
                    onClick={() => {
                      if (window.confirm("Restore this local snapshot? It will replace current habit data.")) {
                        try {
                          habitActions.restoreRollingBackup(index);
                          alert("Snapshot restored.");
                        } catch {
                          alert("Could not restore this snapshot. Check available storage.");
                        }
                      }
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-border/40 px-3 py-2 text-left hover:bg-white/[0.04]"
                  >
                    <span className="text-xs text-foreground">
                      {new Date(snapshot.timestamp).toLocaleString()} · {snapshot.habits.length} habits
                    </span>
                    <ChevronRight className="size-3.5 text-faint" />
                  </button>
                ))}
              </div>
            )}

            {/* Restore File Input accepting all 5 formats */}
            <label className="flex w-full items-center gap-3 rounded-2xl p-3 bg-surface-2 border border-white/5 hover:bg-white/[0.04] text-left transition-colors cursor-pointer">
              <span className="grid size-9 place-items-center rounded-xl bg-ember-soft text-ember">
                <Upload className="size-4" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">Inspect &amp; Restore Backup</p>
                <p className="text-xs text-muted-foreground">
                  Accepts .json, .csv, .tsv, .md, and .vault
                </p>
              </div>
              <input
                type="file"
                accept=".json,.csv,.tsv,.md,.vault"
                onChange={onFileUpload}
                className="hidden"
              />
              <ChevronRight className="size-4 text-faint" />
            </label>

            {onOpenAirGapped && (
              <button
                type="button"
                onClick={() => {
                  setActiveSection(null);
                  onOpenAirGapped();
                }}
                className="flex w-full items-center gap-3 rounded-2xl p-3 bg-surface-2 border border-white/5 hover:bg-white/[0.04] text-left transition-colors cursor-pointer"
              >
                <span className="grid size-9 place-items-center rounded-xl bg-ember-soft text-ember">
                  <QrCode className="size-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">Air-Gapped QR Sync</p>
                  <p className="text-xs text-muted-foreground">Transfer between devices with zero network</p>
                </div>
                <ChevronRight className="size-4 text-faint" />
              </button>
            )}

            {onOpenVaultSync && (
              <button
                type="button"
                onClick={() => {
                  setActiveSection(null);
                  onOpenVaultSync();
                }}
                className="flex w-full items-center gap-3 rounded-2xl p-3 bg-surface-2 border border-white/5 hover:bg-white/[0.04] text-left transition-colors cursor-pointer"
              >
                <span className="grid size-9 place-items-center rounded-xl bg-ember-soft text-ember">
                  <Sparkles className="size-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">Encrypted Peer Vault Sync</p>
                  <p className="text-xs text-muted-foreground">
                    Set-union conflict-free cross-device synchronization
                  </p>
                </div>
                <ChevronRight className="size-4 text-faint" />
              </button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={activeSection === "widgets"} onOpenChange={(open) => !open && closeActiveSection()}>
        <DialogContent className={settingsDialogClass("max-w-lg rounded-3xl border border-white/10 bg-surface p-6 space-y-4")}>
          <DialogHeader><DialogTitle>Home-screen Widgets</DialogTitle><DialogDescription>Keep your habits close on your Android launcher.</DialogDescription></DialogHeader>
          <WidgetSettings />
        </DialogContent>
      </Dialog>

      {/* MODAL: About This App Sub-Screen */}
      <Dialog
        open={activeSection === "about"}
        onOpenChange={(open) => !open && closeActiveSection()}
      >
        <DialogContent className={settingsDialogClass("max-w-lg rounded-3xl border border-white/10 bg-surface p-6 space-y-4")}>
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold pr-8">About Daily Spark</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              A calm, honest habit tracker built for lasting consistency.
            </DialogDescription>
          </DialogHeader>


          <div className="min-w-0 space-y-3 pt-2 text-sm text-muted-foreground">
            <div className="p-4 rounded-2xl bg-surface-2 border border-white/5 space-y-2.5">
              <div className="flex flex-col gap-1 border-b border-border/40 pb-3 last:border-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4 [&>span:last-child]:sm:max-w-[60%] [&>span:last-child]:sm:text-right">
                <span className="text-foreground font-semibold">Version</span>
                <span className="font-mono text-xs text-ember font-bold">{getInstalledAppVersion()}</span>
              </div>
              <div className="flex flex-col gap-1 border-b border-border/40 pb-3 last:border-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4 [&>span:last-child]:sm:max-w-[60%] [&>span:last-child]:sm:text-right">
                <span className="text-foreground font-semibold">License</span>
                <span>MIT (100% Free &amp; Open Source)</span>
              </div>
              <div className="flex flex-col gap-1 border-b border-border/40 pb-3 last:border-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4 [&>span:last-child]:sm:max-w-[60%] [&>span:last-child]:sm:text-right">
                <span className="text-foreground font-semibold">Architecture</span>
                <span>Offline-First (Zero Cloud, Local Storage)</span>
              </div>
              <div className="flex flex-col gap-1 border-b border-border/40 pb-3 last:border-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4 [&>span:last-child]:sm:max-w-[60%] [&>span:last-child]:sm:text-right">
                <span className="text-foreground font-semibold">Author</span>
                <a
                  href={SITE.authorUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-ember hover:underline font-medium"
                >
                  {SITE.author}
                </a>
              </div>
            </div>

            <section className="min-w-0 space-y-3 rounded-2xl border border-border bg-surface-2 p-4" aria-label="Help and community">
              <h3 className="font-semibold text-foreground">Help &amp; community</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                <a
                  href={SITE.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-11 min-w-0 items-center gap-3 rounded-xl border border-border/50 bg-surface p-3 text-left hover:bg-surface-2"
                >
                  <Github className="size-4 shrink-0 text-ember" aria-hidden="true" />
                  <span className="min-w-0 break-words text-sm font-semibold">GitHub Repository</span>
                  <ChevronRight className="size-4 shrink-0 text-faint" aria-hidden="true" />
                </a>
                <a
                  href={SITE.issues}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-11 min-w-0 items-center gap-3 rounded-xl border border-border/50 bg-surface p-3 text-left hover:bg-surface-2"
                >
                  <Bug className="size-4 shrink-0 text-ember" aria-hidden="true" />
                  <span className="min-w-0 break-words text-sm font-semibold">Report an Issue</span>
                  <ChevronRight className="size-4 shrink-0 text-faint" aria-hidden="true" />
                </a>
              </div>
            </section>

            <section className="min-w-0 space-y-3 rounded-2xl border border-border bg-surface-2 p-4" aria-label="App updates">
              <h3 className="font-semibold text-foreground">App updates</h3>
              <Button variant="outline" className="h-auto min-h-11 whitespace-normal text-center" onClick={checkUpdate} disabled={updateStatus === "Checking for updates..."}>Check for updates</Button>
              {updateStatus && <p role="status" className="text-sm">{updateStatus}</p>}
              {update && <>
                {update.notes && <p className="max-h-48 overflow-y-auto whitespace-pre-wrap text-sm">{update.notes}</p>}
                <a className="inline-flex min-h-11 items-center rounded-xl bg-ember px-4 text-sm font-semibold text-white" href={update.downloadUrl ?? update.url} target="_blank" rel="noreferrer" onClick={(event) => {
                  try { saveUpgradeCheckpoint(update.version); }
                  catch { event.preventDefault(); setUpdateStatus("Update paused: could not save a recovery checkpoint. Export a full backup and free device storage first."); }
                }}>{update.downloadUrl ? "Download update" : "View release and downloads"}</a>
              </>}
              <p className="text-xs leading-relaxed">Install updates over this app to keep your data. Returning to an older version may require restoring the pre-update backup.</p>
              {readUpgradeCheckpoint() && <Button variant="outline" className="h-auto min-h-11 w-full whitespace-normal text-center" onClick={exportRecovery}>Export pre-update recovery backup</Button>}
            </section>

            {/* In-app Legal Dialog Triggers */}
            <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveSection("privacyPolicy")}
                className="min-h-11 h-auto whitespace-normal py-3 rounded-xl border-white/10 bg-surface-2 text-xs font-semibold hover:bg-white/[0.08] text-foreground"
              >
                Privacy Policy
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveSection("termsConditions")}
                className="min-h-11 h-auto whitespace-normal py-3 rounded-xl border-white/10 bg-surface-2 text-xs font-semibold hover:bg-white/[0.08] text-foreground"
              >
                Terms &amp; Conditions
              </Button>
            </div>

            <div
              data-testid="privacy-card"
              role="region"
              aria-label="Privacy Information"
              className="rounded-2xl border border-white/10 bg-surface-2/80 p-4 space-y-2"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-ember" />
                <h3 className="font-display text-sm font-bold text-foreground">Privacy Guarantee</h3>
              </div>
              <p className="text-xs text-foreground/90 font-medium leading-relaxed">
                No accounts, No servers, No ads, No analytics, No data leaves this device
              </p>
            </div>

            <p className="text-xs leading-relaxed text-faint px-1">
              Daily Spark was created to prove that habit tracking can be quiet, private, and honest.
              No artificial pressure, no streak-shaming, and no commercial tracking.
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL: In-App Privacy Policy Dialog */}
      <Dialog
        open={activeSection === "privacyPolicy"}
        onOpenChange={(open) => !open && setActiveSection("about")}
      >
        <DialogContent className={settingsDialogClass("max-w-lg rounded-3xl border border-white/10 bg-surface p-6 max-h-[85vh] overflow-y-auto space-y-4")}>
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold flex items-center gap-2">
              <ShieldCheck className="size-5 text-ember" />
              Privacy Policy
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Effective Date: October 2026 · Daily Spark {getInstalledAppVersion()}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
            <div className="p-3 rounded-xl bg-surface-2 border border-white/5 text-foreground font-medium">
              Zero Cloud, Zero Tracking, 100% Local Device Storage.
            </div>
            <p>
              <strong>1. Data Collection:</strong> Daily Spark does not collect, transmit, store, or sell any personal data, usage metrics, habit names, notes, or device identifiers. There are no analytics SDKs, advertising beacons, or telemetry libraries embedded in the application.
            </p>
            <p>
              <strong>2. Local Storage:</strong> All habits, logs, streaks, and preferences reside strictly within your browser&apos;s sandboxed localStorage or IndexedDB on your device.
            </p>
            <p>
              <strong>3. Backups &amp; Sync:</strong> Backups are created client-side. When using Air-Gapped QR sync or Encrypted Vault files, data is transferred peer-to-peer or encrypted with AES-GCM-256 before leaving your device. No unencrypted data is ever sent to any server.
            </p>
            <p>
              <strong>4. Biometrics:</strong> When App Lock Biometrics are enabled, the WebAuthn standard authenticates locally with your hardware security enclave (e.g., Windows Hello, Touch ID, Android Biometrics). Biometric credentials never leave your hardware.
            </p>
          </div>
          <div className="flex justify-end pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setActiveSection("about")}
              className="rounded-xl"
            >
              Back to About
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL: In-App Terms & Conditions Dialog */}
      <Dialog
        open={activeSection === "termsConditions"}
        onOpenChange={(open) => !open && setActiveSection("about")}
      >
        <DialogContent className={settingsDialogClass("max-w-lg rounded-3xl border border-white/10 bg-surface p-6 max-h-[85vh] overflow-y-auto space-y-4")}>
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold flex items-center gap-2">
              <Info className="size-5 text-ember" />
              Terms &amp; Conditions
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              MIT License · Free &amp; Open Source
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
            <p>
              <strong>1. License &amp; Usage:</strong> Daily Spark is open-source software licensed under the MIT License. You are free to use, inspect, modify, and distribute the application for personal or commercial use in accordance with the license.
            </p>
            <p>
              <strong>2. No Warranty:</strong> The software is provided &quot;as is&quot;, without warranty of any kind, express or implied. The authors are not liable for any claims, damages, or data loss arising from the use of the application.
            </p>
            <p>
              <strong>3. Data Ownership &amp; Responsibility:</strong> Because Daily Spark operates entirely offline without remote cloud servers, you maintain complete ownership and responsibility for backing up your data regularly using the export features.
            </p>
          </div>
          <div className="flex justify-end pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setActiveSection("about")}
              className="rounded-xl"
            >
              Back to About
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
