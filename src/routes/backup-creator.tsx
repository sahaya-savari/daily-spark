import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/landing/SiteChrome";
import { BackupCreator } from "@/components/landing/BackupCreator";
import { siteUrl } from "@/lib/site";

export const Route = createFileRoute("/backup-creator")({
  head: () => ({ meta: [{title:"Streak Backup Creator - Daily Spark"},{name:"description",content:"Create an importable Daily Spark backup from your streak names and completed days, privately on your device."}], links:[{rel:"canonical",href:siteUrl("/backup-creator")}] }),
  component: BackupCreatorPage,
});
function BackupCreatorPage() {
  return <div className="min-h-screen bg-background text-foreground"><SiteHeader sticky={false} />
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
      <header className="mb-8 max-w-2xl space-y-4"><p className="text-xs font-semibold uppercase tracking-widest text-ember">Start with your history</p><h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">Streak Backup Creator</h1><p className="text-base leading-relaxed text-muted-foreground">Enter your streak names and the consecutive days you have already completed. Download a backup, then review and import it in Daily Spark. Your next check-in continues the streak.</p></header>
      <BackupCreator />
    </main><SiteFooter /></div>;
}
