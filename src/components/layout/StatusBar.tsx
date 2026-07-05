import { useImportProgressStore } from "../../store/importProgressStore";
import { ProgressBar } from "../ui/ProgressBar";

export function StatusBar() {
  const { isRunning, phase, processedCount, totalCount, currentTitle } =
    useImportProgressStore();

  return (
    <footer className="flex h-7 shrink-0 items-center justify-between border-t border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 text-xs text-[var(--color-text-muted)]">
      {isRunning ? (
        <div className="flex flex-1 items-center gap-3">
          <span className="shrink-0">
            {phase === "matching" ? "Matching" : "Importing"} {processedCount}/
            {totalCount}
          </span>
          <ProgressBar
            value={processedCount}
            max={totalCount || 1}
            className="h-1.5 max-w-xs"
          />
          <span className="truncate text-[var(--color-text-muted)]">
            {currentTitle}
          </span>
        </div>
      ) : (
        <span>Ready</span>
      )}
      <span className="shrink-0">Anime Vault v0.1.0</span>
    </footer>
  );
}
