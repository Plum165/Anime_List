import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { Card } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import type { ImportRowRow } from "../../../database/types";

interface SummaryStepProps {
  rows: ImportRowRow[];
  onImportAnother: () => void;
}

export function SummaryStep({ rows, onImportAnother }: SummaryStepProps) {
  const navigate = useNavigate();
  const imported = rows.filter((r) => r.season_chain_status === "done").length;
  const unmatched = rows.filter((r) => r.match_status === "unmatched").length;
  const errored = rows.filter((r) => r.season_chain_status === "error").length;

  return (
    <Card className="flex flex-col items-center gap-4 p-10 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-success)]/20">
        <CheckCircle2 className="h-6 w-6 text-[var(--color-success)]" />
      </div>
      <div>
        <p className="font-medium text-[var(--color-text-primary)]">
          Import complete
        </p>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          {imported} imported, {unmatched} unmatched, {errored} errored.
        </p>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onImportAnother}>
          Import another file
        </Button>
        <Button onClick={() => navigate("/library")}>View Library</Button>
      </div>
    </Card>
  );
}
