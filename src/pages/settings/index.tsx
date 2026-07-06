import { useCallback, useEffect, useState } from "react";
import {
  SlidersHorizontal,
  Palette,
  Download,
  HardDrive,
  Database,
  RefreshCw,
  Sparkles,
  Info,
  LifeBuoy,
} from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { getCacheStats, clearArtworkCache } from "../../database/queries/artworkQueries";
import { runArtworkDownloadQueue, repairArtworkCache } from "../../services/artwork/artworkQueue";
import { useArtworkCacheStore } from "../../store/artworkCacheStore";

const SETTINGS_SECTIONS = [
  { icon: SlidersHorizontal, title: "General", description: "Language, startup behavior, defaults." },
  { icon: Palette, title: "Appearance", description: "Theme, accent color, layout density." },
  { icon: Download, title: "Import", description: "Default import behavior and file handling." },
  { icon: Database, title: "Database", description: "Database size, export, backup, and restore." },
  { icon: RefreshCw, title: "Metadata", description: "Refresh rate and source for Jikan metadata." },
  { icon: Sparkles, title: "AI", description: "Optional AI-assisted recommendations and tagging." },
  { icon: Info, title: "About", description: "Version, licenses, and release notes." },
  { icon: LifeBuoy, title: "Support", description: "Report issues or get help." },
];

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 MB";
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

function CacheSettingsCard() {
  const [stats, setStats] = useState({ count: 0, totalBytes: 0 });
  const { isRunning, processedCount, totalCount, startJob, updateProgress, finishJob } =
    useArtworkCacheStore();

  const refreshStats = useCallback(async () => {
    setStats(await getCacheStats());
  }, []);

  useEffect(() => {
    void refreshStats();
  }, [refreshStats]);

  const runJob = useCallback(
    async (job: (onProgress: (i: { processed: number; total: number; currentTitle: string }) => void) => Promise<void>) => {
      startJob();
      await job(({ processed, total, currentTitle }) =>
        updateProgress(processed, total, currentTitle),
      );
      finishJob();
      await refreshStats();
    },
    [startJob, updateProgress, finishJob, refreshStats],
  );

  return (
    <Card className="p-4 sm:col-span-2 lg:col-span-3">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-bg-overlay)]">
          <HardDrive className="h-4 w-4 text-[var(--color-accent-purple)]" />
        </div>
        <div>
          <p className="font-medium text-[var(--color-text-primary)]">Cache</p>
          <p className="text-sm text-[var(--color-text-muted)]">
            {stats.count} artwork file{stats.count === 1 ? "" : "s"} cached —{" "}
            {formatBytes(stats.totalBytes)}
          </p>
        </div>
      </div>

      {isRunning && (
        <div className="mt-4 space-y-2">
          <ProgressBar value={processedCount} max={totalCount || 1} />
          <p className="text-xs text-[var(--color-text-muted)]">
            {processedCount}/{totalCount}
          </p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          size="sm"
          disabled={isRunning}
          onClick={() => runJob(runArtworkDownloadQueue)}
        >
          Download missing artwork
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={isRunning}
          onClick={() => runJob(repairArtworkCache)}
        >
          Repair cache
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={isRunning}
          onClick={async () => {
            await clearArtworkCache();
            await refreshStats();
          }}
        >
          Clear cache
        </Button>
      </div>
    </Card>
  );
}

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <SectionTitle
        title="Settings"
        subtitle="Configure Anime Vault to your liking"
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <CacheSettingsCard />
        {SETTINGS_SECTIONS.map(({ icon: Icon, title, description }) => (
          <Card key={title} className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-bg-overlay)]">
                <Icon className="h-4 w-4 text-[var(--color-accent-purple)]" />
              </div>
              <p className="font-medium text-[var(--color-text-primary)]">
                {title}
              </p>
            </div>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              {description}
            </p>
          </Card>
        ))}
      </div>
      <p className="text-xs text-[var(--color-text-muted)]">
        Cache is now functional. The remaining sections are placeholders —
        they become functional in a future phase.
      </p>
    </div>
  );
}
