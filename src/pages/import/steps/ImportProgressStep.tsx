import { Card } from "../../../components/ui/Card";
import { ProgressBar } from "../../../components/ui/ProgressBar";
import { useImportProgressStore } from "../../../store/importProgressStore";

export function ImportProgressStep() {
  const { processedCount, totalCount, currentTitle } = useImportProgressStore();

  return (
    <Card className="space-y-4 p-6">
      <p className="font-medium text-[var(--color-text-primary)]">
        Fetching metadata and assembling seasons…
      </p>
      <ProgressBar value={processedCount} max={totalCount || 1} />
      <p className="text-sm text-[var(--color-text-muted)]">
        {processedCount}/{totalCount} — {currentTitle || "Starting…"}
      </p>
      <p className="text-xs text-[var(--color-text-muted)]">
        This can take a few minutes for large lists — MyAnimeList's API is
        rate-limited. Artwork loads live from MAL's CDN; nothing is downloaded
        to disk yet.
      </p>
    </Card>
  );
}
