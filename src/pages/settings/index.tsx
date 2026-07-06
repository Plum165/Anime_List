import { useCallback, useEffect, useState } from "react";
import {
  SlidersHorizontal,
  Download,
  HardDrive,
  Database,
  RefreshCw,
  Sparkles,
  LifeBuoy,
  Sun,
  Moon,
  Save,
  Upload,
  FileJson,
} from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { getCacheStats, clearArtworkCache } from "../../database/queries/artworkQueries";
import { runArtworkDownloadQueue, repairArtworkCache } from "../../services/artwork/artworkQueue";
import { useArtworkCacheStore } from "../../store/artworkCacheStore";
import { useUi } from "../../components/layout/UiProvider";
import { useStorageStats } from "../../hooks/useStorageStats";
import { createBackup, exportLibrary, restoreBackup } from "../../services/backup/backupService";

const PLACEHOLDER_SECTIONS = [
  { icon: SlidersHorizontal, title: "General", description: "Language, startup behavior, defaults." },
  { icon: Download, title: "Import", description: "Default import behavior and file handling." },
  { icon: RefreshCw, title: "Metadata", description: "Refresh rate and source for Jikan metadata." },
  { icon: Sparkles, title: "AI", description: "Optional AI-assisted recommendations and tagging." },
  { icon: LifeBuoy, title: "Support", description: "Report issues or get help." },
];

const ROADMAP = [
  "App shell — layout, sidebar, header, routing, theme",
  "Home dashboard with real data",
  "Library page, poster grid, search, filters",
  "Import wizard, spreadsheet parsing, local SQLite database",
  "Metadata fetching and local artwork caching",
  "Anime details page, favorites, collections",
  "Statistics dashboard",
  "Settings and maintenance (backup, restore, export, theme)",
  "Polish — animations, accessibility, performance",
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
        <Button size="sm" disabled={isRunning} onClick={() => runJob(runArtworkDownloadQueue)}>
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

function DatabaseToolsCard() {
  const { databaseBytes } = useStorageStats();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function run(label: string, action: () => Promise<{ status: string; path?: string }>) {
    setBusy(true);
    setMessage(null);
    try {
      const result = await action();
      if (result.status === "cancelled") {
        setMessage(null);
      } else if (result.status === "done" && "path" in result && result.path) {
        setMessage(`${label} saved to ${result.path}`);
      } else {
        setMessage(`${label} complete — please close and reopen Anime Vault.`);
      }
    } catch (error) {
      setMessage(`${label} failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="p-4 sm:col-span-2 lg:col-span-3">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-bg-overlay)]">
          <Database className="h-4 w-4 text-[var(--color-accent-purple)]" />
        </div>
        <div>
          <p className="font-medium text-[var(--color-text-primary)]">Database</p>
          <p className="text-sm text-[var(--color-text-muted)]">
            {formatBytes(databaseBytes)}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" disabled={busy} onClick={() => run("Backup", createBackup)}>
          <Save className="h-4 w-4" />
          Backup
        </Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => run("Restore", restoreBackup)}>
          <Upload className="h-4 w-4" />
          Restore
        </Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => run("Export", exportLibrary)}>
          <FileJson className="h-4 w-4" />
          Export Library
        </Button>
      </div>

      {message && (
        <p className="mt-3 text-xs text-[var(--color-text-muted)]">{message}</p>
      )}
    </Card>
  );
}

function AppearanceCard() {
  const { theme, toggleTheme } = useUi();

  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-bg-overlay)]">
          {theme === "dark" ? (
            <Moon className="h-4 w-4 text-[var(--color-accent-purple)]" />
          ) : (
            <Sun className="h-4 w-4 text-[var(--color-accent-purple)]" />
          )}
        </div>
        <p className="font-medium text-[var(--color-text-primary)]">Appearance</p>
      </div>
      <p className="mt-2 text-sm text-[var(--color-text-muted)]">Theme</p>
      <div className="mt-2 flex gap-1 rounded-lg border border-[var(--color-border)] p-1">
        <Button
          size="sm"
          variant={theme === "dark" ? "secondary" : "ghost"}
          className="flex-1"
          onClick={() => theme !== "dark" && toggleTheme()}
        >
          <Moon className="h-4 w-4" />
          Dark
        </Button>
        <Button
          size="sm"
          variant={theme === "light" ? "secondary" : "ghost"}
          className="flex-1"
          onClick={() => theme !== "light" && toggleTheme()}
        >
          <Sun className="h-4 w-4" />
          Light
        </Button>
      </div>
    </Card>
  );
}

function AboutCard() {
  return (
    <Card className="p-4 sm:col-span-2 lg:col-span-3">
      <p className="font-medium text-[var(--color-text-primary)]">About Anime Vault</p>
      <p className="mt-1 text-sm text-[var(--color-text-muted)]">
        Version 0.1.0 — an offline-first desktop anime library built with
        Tauri, React, TypeScript, and Tailwind CSS.
      </p>
      <p className="mt-3 text-xs font-medium text-[var(--color-text-secondary)]">
        Roadmap
      </p>
      <ol className="mt-1 space-y-1 text-xs text-[var(--color-text-muted)]">
        {ROADMAP.map((item, i) => (
          <li key={item}>
            {i + 1}. {item}
          </li>
        ))}
      </ol>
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
        <DatabaseToolsCard />
        <CacheSettingsCard />
        <AppearanceCard />
        {PLACEHOLDER_SECTIONS.map(({ icon: Icon, title, description }) => (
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
        <AboutCard />
      </div>
      <p className="text-xs text-[var(--color-text-muted)]">
        Database, Cache, and Appearance are functional. The remaining
        sections are placeholders — they become functional in a future
        phase.
      </p>
    </div>
  );
}
