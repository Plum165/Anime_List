import { Card } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";
import { ProgressBar } from "../../../components/ui/ProgressBar";
import { useImportProgressStore } from "../../../store/importProgressStore";
import type { ImportRowRow } from "../../../database/types";

interface MatchStepProps {
  rows: ImportRowRow[];
  isRunning: boolean;
  onContinue: () => void;
}

function statusVariant(status: ImportRowRow["match_status"]) {
  switch (status) {
    case "matched":
      return "success" as const;
    case "ambiguous":
      return "warning" as const;
    case "unmatched":
      return "danger" as const;
    default:
      return "neutral" as const;
  }
}

export function MatchStep({ rows, isRunning, onContinue }: MatchStepProps) {
  const { processedCount, totalCount, currentTitle } = useImportProgressStore();

  if (isRunning || rows.length === 0) {
    return (
      <Card className="space-y-4 p-6">
        <p className="font-medium text-[var(--color-text-primary)]">
          Matching titles against MyAnimeList…
        </p>
        <ProgressBar value={processedCount} max={totalCount || 1} />
        <p className="text-sm text-[var(--color-text-muted)]">
          {processedCount}/{totalCount} — {currentTitle || "Starting…"}
        </p>
      </Card>
    );
  }

  const matched = rows.filter((r) => r.match_status === "matched").length;
  const ambiguous = rows.filter((r) => r.match_status === "ambiguous").length;
  const unmatched = rows.filter((r) => r.match_status === "unmatched").length;

  return (
    <Card className="space-y-4 p-6">
      <div className="flex gap-3">
        <Badge variant="success">{matched} matched</Badge>
        <Badge variant="warning">{ambiguous} low-confidence</Badge>
        <Badge variant="danger">{unmatched} unmatched</Badge>
      </div>

      <div className="max-h-96 overflow-y-auto rounded-lg border border-[var(--color-border)]">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-[var(--color-bg-overlay)] text-[var(--color-text-muted)]">
            <tr>
              <th className="px-3 py-2 font-medium">Your title</th>
              <th className="px-3 py-2 font-medium">Matched to</th>
              <th className="px-3 py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-[var(--color-border)]">
                <td className="px-3 py-2 text-[var(--color-text-primary)]">
                  {row.source_title}
                </td>
                <td className="px-3 py-2 text-[var(--color-text-secondary)]">
                  {row.matched_title ?? "—"}
                </td>
                <td className="px-3 py-2">
                  <Badge variant={statusVariant(row.match_status)}>
                    {row.match_status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end">
        <Button onClick={onContinue}>Continue to import</Button>
      </div>
    </Card>
  );
}
