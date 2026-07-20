import { Card } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";
import type { ParsedRow } from "../../../services/import/parseSpreadsheet";
import type { ValidationResult } from "../../../services/import/validate";

interface PreviewStepProps {
  rows: ParsedRow[];
  validation: ValidationResult | null;
  groupRelatedSeasons: boolean;
  onGroupRelatedSeasonsChange: (value: boolean) => void;
  onContinue: () => void;
  onBack: () => void;
}

export function PreviewStep({
  rows,
  validation,
  groupRelatedSeasons,
  onGroupRelatedSeasonsChange,
  onContinue,
  onBack,
}: PreviewStepProps) {
  const hasErrors = (validation?.errors.length ?? 0) > 0;

  return (
    <Card className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium text-[var(--color-text-primary)]">
            {rows.length} row{rows.length === 1 ? "" : "s"} found
          </p>
          <p className="text-sm text-[var(--color-text-muted)]">
            Review the parsed data before matching against MyAnimeList.
          </p>
        </div>
        <Badge variant={hasErrors ? "danger" : "success"}>
          {hasErrors ? "Needs attention" : "Looks good"}
        </Badge>
      </div>

      {validation?.errors.map((message) => (
        <p key={message} className="text-sm text-[var(--color-danger)]">
          {message}
        </p>
      ))}
      {validation?.warnings.map((message) => (
        <p key={message} className="text-sm text-[var(--color-warning)]">
          {message}
        </p>
      ))}

      <div className="max-h-96 overflow-y-auto rounded-lg border border-[var(--color-border)]">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-[var(--color-bg-overlay)] text-[var(--color-text-muted)]">
            <tr>
              <th className="px-3 py-2 font-medium">Title</th>
              <th className="px-3 py-2 font-medium">Watched</th>
              <th className="px-3 py-2 font-medium">Rating</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.rowIndex}
                className="border-t border-[var(--color-border)]"
              >
                <td className="px-3 py-2 text-[var(--color-text-primary)]">
                  {row.title}
                </td>
                <td className="px-3 py-2 text-[var(--color-text-secondary)]">
                  {row.watched === null ? "—" : row.watched ? "Yes" : "No"}
                </td>
                <td className="px-3 py-2 text-[var(--color-text-secondary)]">
                  {row.rating ?? "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-overlay)] p-4">
        <label className="flex items-center gap-2 text-sm text-[var(--color-text-primary)]">
          <input
            type="checkbox"
            checked={groupRelatedSeasons}
            onChange={(event) => onGroupRelatedSeasonsChange(event.target.checked)}
            className="h-4 w-4 rounded border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-accent-purple)]"
          />
          Group related seasons into a single franchise when importing
        </label>
        <p className="mt-2 text-xs text-[var(--color-text-muted)]">
          Disable this if entries like Dragon Ball Z / Super / GT should be imported as separate items.
        </p>
      </div>

      <div className="flex justify-between">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button onClick={onContinue} disabled={hasErrors || rows.length === 0}>
          Continue to matching
        </Button>
      </div>
    </Card>
  );
}
